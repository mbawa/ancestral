// =============================================================================
// STEP 9 — MINUTE-BY-MINUTE SOLVER (public entry point: calculateExposure)
// -----------------------------------------------------------------------------
// Method: for each minute starting at the chosen clock time, compute SZA at the minute's
// midpoint, then UVI → dose → IU, accumulating until the target IU is reached or the
// 0.5 MED ceiling would be exceeded. Because the loop steps FORWARD in time, a late
// afternoon start correctly sees the sun dropping during the exposure.
//
// Output minutes are fractional (exact crossing within the final minute); UI uses the
// rounded-up `minutesToTargetDisplay`.
// LIMITATION: the search window is capped (MAX_SEARCH_MINUTES) and stops at sunset.
// UI HINTS: `sunQuality` ("none" | "low" | "good") drives the "sun angle too low"
// state; `areaCappedByPlateau` drives the "more skin adds no vitamin D" note.
// DESIGN: a start time BEFORE usable UV returns no_uvb; we deliberately do not count
// forward through the dark period.
// =============================================================================

import { resolveInputs } from "./00-inputs";
import { cosSolarZenith, localClockToUtc, solarZenithDeg } from "./01-solar";
import { estimateUvi } from "./02-uv-index";
import { erythemalDoseRate, vitaminDWeightedDoseRate } from "./03-uv-dose";
import { doseToIU } from "./04-vitd-target";
import {
  applyBodyGeometry,
  effectiveAreaFraction,
  isAreaCappedByPlateau,
} from "./05-body";
import { melaninFactor } from "./06-skin";
import { ageFactor, bmiFactor, computeBmi } from "./07-age-bmi";
import { safetyCeilingJPerM2 } from "./08-safety";
import {
  COS_SZA_VALIDATED_MIN,
  LOW_SUN_UVI_THRESHOLD,
  MAX_SEARCH_MINUTES,
  MIN_COS_SZA,
} from "./constants";
import type {
  ExposureInput,
  ExposureResult,
  ExposureStatus,
  SunQuality,
} from "./types";

export function calculateExposure(raw: ExposureInput): ExposureResult {
  const { inputs, assumptions } = resolveInputs(raw);
  const warnings: string[] = [];

  const start = localClockToUtc(inputs.date, inputs.localTime, inputs.timeZone);

  // Constant per-run factors
  const melanin = melaninFactor(inputs.skinType);
  const ageF = ageFactor(inputs.age);
  const bmiF = bmiFactor(computeBmi(inputs.weightKg, inputs.heightCm), inputs.age);
  const areaEff = effectiveAreaFraction(inputs.bodyAreaFraction);
  const areaCappedByPlateau = isAreaCappedByPlateau(inputs.bodyAreaFraction);
  const ceiling = safetyCeilingJPerM2(inputs.skinType, inputs.sunAdapted);
  const cloud = inputs.cloudCover;

  if (areaCappedByPlateau) {
    warnings.push(
      "Exposed area above 35% of the body does not add more vitamin D in this model (saturation plateau).",
    );
  }

  const sample = (minuteIndex: number) => {
    const t = new Date(start.getTime() + (minuteIndex + 0.5) * 60000);
    const cos = cosSolarZenith(t, inputs.latitude, inputs.longitude);
    const { uviClear, uviAmbient } = estimateUvi(cos, inputs.altitudeM, cloud);
    const eryRate = erythemalDoseRate(uviAmbient); // J/m²/min, horizontal ambient
    const vitD = vitaminDWeightedDoseRate(eryRate, uviClear); // horizontal
    const iuRate = doseToIU(applyBodyGeometry(vitD), {
      areaEff,
      melanin,
      age: ageF,
      bmi: bmiF,
    });
    return { cos, uviClear, uviAmbient, eryRate, iuRate };
  };

  const first = sample(0);
  const szaDeg = solarZenithDeg(first.cos);
  const startSnapshot = {
    solarZenithDeg: szaDeg,
    solarElevationDeg: 90 - szaDeg,
    uviClear: first.uviClear,
    uviAmbient: first.uviAmbient,
    iuPerMinute: first.iuRate,
  };

  // Sun-angle classification for the UI (geometry only; clouds ignored).
  let sunQuality: SunQuality;
  if (first.cos <= MIN_COS_SZA) sunQuality = "none";
  else if (first.uviClear < LOW_SUN_UVI_THRESHOLD) sunQuality = "low";
  else sunQuality = "good";

  if (first.cos > 0 && first.cos < COS_SZA_VALIDATED_MIN && first.eryRate > 0) {
    warnings.push(
      "Sun is low (zenith angle above 60°): the UV estimate is only a rough, low-UV approximation.",
    );
  }

  let eryAccum = 0;
  let iuAccum = 0;
  let minutesToTarget: number | null = null;
  let safeMinutes: number | null = null;
  let safetyStopped = false;

  for (let i = 0; i < MAX_SEARCH_MINUTES; i++) {
    const s = i === 0 ? first : sample(i);
    if (s.eryRate <= 0) break; // sun too low / set → no more UVB

    // Step 8: check ceiling BEFORE adding this minute (only the usable fraction counts).
    const usable = Math.min(1, (ceiling - eryAccum) / s.eryRate);

    if (minutesToTarget === null && iuAccum + s.iuRate * usable >= inputs.targetIU) {
      minutesToTarget = i + (inputs.targetIU - iuAccum) / s.iuRate;
    }

    iuAccum += s.iuRate * usable;
    eryAccum += s.eryRate * usable;

    if (usable < 1) {
      safeMinutes = i + usable;
      safetyStopped = true;
      break;
    }
  }

  let status: ExposureStatus;
  if (first.eryRate <= 0) status = "no_uvb";
  else if (minutesToTarget !== null) status = "ok";
  else if (safetyStopped) status = "unsafe";
  else status = "insufficient";

  return {
    status,
    sunQuality,
    targetIU: inputs.targetIU,
    minutesToTarget,
    minutesToTargetDisplay:
      minutesToTarget === null ? null : Math.max(1, Math.ceil(minutesToTarget)),
    safeMinutes,
    iuAtStop: iuAccum,
    areaCappedByPlateau,
    startSnapshot,
    assumptions,
    warnings,
    startUtcIso: start.toISOString(),
  };
}