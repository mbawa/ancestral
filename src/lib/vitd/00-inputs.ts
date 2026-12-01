// =============================================================================
// STEP 0 — INPUT RESOLUTION & SANE DEFAULTS
// -----------------------------------------------------------------------------
// Required controls (skin type, area, time, location, target) have NO defaults here.
// Fine-tune controls live in the "More settings" modal; when the user leaves one
// unset we fall back to the neutral defaults below. Each default records its
// directional effect, and the solver surfaces these as assumptions[] so the UI can
// say "result may be somewhat higher/lower depending on ...".
// =============================================================================

import { DEFAULT_TARGET_IU } from "./constants";
import type { AssumptionNote, ExposureInput, ResolvedInputs } from "./types";

export const FINE_TUNE_DEFAULTS = {
  cloudCover: "clear",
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
  // OPTIMISTIC (too short). The real burn limit is also longer on a cloudy day, so
  // the default keeps the BURN LIMIT CONSERVATIVE (too short).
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
  // DEFAULT: NOT ADJUSTED (ageFactor = 1.00, as for age <= 20).
  // Reason: their page doesn't say what to use when age is skipped, and any fixed
  // age would be a number we invented. Neutral also matches their BMI handling.
  // EFFECT of default: real minutes for adults are LONGER than shown:
  //   age 30 ≈ +15%, 50 ≈ +52%, 70 ≈ +100%  (1 / 0.87^((age-20)/10)).
  // Minutes are OPTIMISTIC (short) for adults. No effect on the burn limit.
  const age = input.age;
  if (age === undefined) {
    assumptions.push({
      factor: "Age",
      used: "not adjusted",
      effect:
        "Skin makes less vitamin D with age: if you are over 20, you need more time than shown (≈ +15% at 30, ≈ +50% at 50, ≈ +100% at 70).",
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

  // --- Sun adaptation ---------------------------------------------------------
  // DEFAULT: not adapted (ceiling × 1.0). Source for the option: Sheehan et al. 1998/2002.
  // EFFECT of default: for people with regularly sun-exposed (tanned) skin the real burn
  // limit is up to ~1.4× LONGER than shown; vitamin D minutes are unchanged. The default
  // is the CAUTIOUS side for burn risk.
  const sunAdapted = input.sunAdapted === true;
  if (!sunAdapted) {
    assumptions.push({
      factor: "Sun adaptation",
      used: "not adapted",
      effect:
        "If your skin is regularly sun-exposed (tanned from weeks of sun), your burn limit may be up to about 1.4 times longer than shown. Vitamin D time is unchanged.",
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
      sunAdapted,
    },
    assumptions,
  };
}