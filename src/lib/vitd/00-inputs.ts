// =============================================================================
// STEP 0 — INPUT RESOLUTION & SANE DEFAULTS
// -----------------------------------------------------------------------------
// Required controls (skin type, area, time, location, target) have NO defaults here.
// Fine-tune controls fall back to the defaults below when the user leaves
// "More settings" closed. Each default records its directional effect, and the
// solver surfaces these as assumptions[] so the UI can say
// "result may be somewhat higher/lower depending on ...".
// =============================================================================

import { DEFAULT_TARGET_IU } from "./constants";
import type { AssumptionNote, ExposureInput, ResolvedInputs } from "./types";

export const FINE_TUNE_DEFAULTS = {
  cloudCover: "clear",
  age: 30,
  altitudeM: 0,
} as const;

export function resolveInputs(input: ExposureInput): {
  inputs: ResolvedInputs;
  assumptions: AssumptionNote[];
} {
  const assumptions: AssumptionNote[] = [];

  // --- Cloud cover -----------------------------------------------------------
  // DEFAULT: "clear" (factor 1.0).
  // EFFECT of default: on a partly cloudy day (0.7) real minutes are ~43% LONGER
  // (1/0.7); overcast (0.3) ~3.3× longer. So the default makes the MINUTES
  // OPTIMISTIC (too short) but keeps the BURN LIMIT CONSERVATIVE (too short as
  // well, on a cloudy day you have longer before 0.5 MED). Safe side for burn.
  // Future: auto-fill from Open-Meteo cloud_cover when online.
  let cloudCover = input.cloudCover;
  if (cloudCover === undefined) {
    cloudCover = FINE_TUNE_DEFAULTS.cloudCover;
    assumptions.push({
      factor: "Cloud cover",
      used: "clear sky",
      effect:
        "If it is cloudy, you need more time than shown (partly cloudy ≈ +43%, overcast ≈ ×3). Burn limit also gets longer.",
    });
  }

  // --- Age ---------------------------------------------------------------------
  // DEFAULT: 30 y → ageFactor 0.87 (13% less synthesis than a <=20 y).
  // [ASSUMPTION] Their page doesn't say what to use when age is skipped.
  // EFFECT of default: <=20 y: real minutes ~13% SHORTER than shown. 50 y: real
  // ~32% LONGER. 70 y: real ~75% LONGER.
  let age = input.age;
  if (age === undefined) {
    age = FINE_TUNE_DEFAULTS.age;
    assumptions.push({
      factor: "Age",
      used: "30 years",
      effect:
        "Skin makes less vitamin D with age: if you are older, you need more time than shown (≈ +30% at 50, ≈ +75% at 70). Younger people need slightly less.",
    });
  }

  // --- Altitude ----------------------------------------------------------------
  // DEFAULT: 0 m (sea level). NOT part of their method (ASSUMPTION extension).
  // EFFECT of default: at 1000 m UV is ~10% higher, so real minutes are ~9%
  // SHORTER and the real burn limit ~9% SHORTER than shown → burn risk slightly
  // UNDERSTATED at altitude.
  let altitudeM = input.altitudeM;
  if (altitudeM === undefined) {
    altitudeM = FINE_TUNE_DEFAULTS.altitudeM;
    assumptions.push({
      factor: "Altitude",
      used: "sea level",
      effect:
        "At higher altitude UV is stronger (about +10% per 1000 m): vitamin D time and burn time are both a bit shorter than shown.",
    });
  }

  // --- Weight / height (BMI) --------------------------------------------------
  // DEFAULT: skipped → bmiFactor = 1.00 (this IS their stated behaviour).
  // EFFECT of default: for BMI 30, real minutes ~20% LONGER (25/30); BMI 35 ~40%
  // longer. Default makes minutes OPTIMISTIC for people above BMI 25. No effect on
  // burn limit (BMI isn't part of the burn model).
  if (input.weightKg === undefined || input.heightCm === undefined) {
    assumptions.push({
      factor: "Body weight",
      used: "not adjusted",
      effect:
        "Body fat dilutes vitamin D: if your BMI is above 25 you may need more time than shown (≈ +20% at BMI 30).",
    });
  }

  const targetIU =
    input.targetIU !== undefined && input.targetIU > 0
      ? input.targetIU
      : DEFAULT_TARGET_IU;

  return {
    inputs: {
      latitude: input.latitude,
      longitude: input.longitude,
      timeZone: input.timeZone,
      date: input.date,
      localTime: input.localTime,
      skinType: input.skinType,
      bodyAreaFraction: Math.min(1, Math.max(0, input.bodyAreaFraction)),
      targetIU,
      cloudCover,
      age,
      weightKg: input.weightKg,
      heightCm: input.heightCm,
      altitudeM,
    },
    assumptions,
  };
}