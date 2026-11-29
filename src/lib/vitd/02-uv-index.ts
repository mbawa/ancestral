// =============================================================================
// STEP 2 — ESTIMATING THE UV INDEX
// -----------------------------------------------------------------------------
// Method (VitaminDcalc §2): clear sky, sea level, 300 DU ozone:
//   UVI ≈ 12.5 × cos(SZA)^2.42            (Madronich 2007)
// zero when cos(SZA) <= 0.1; clouds scale ambient UV by 1.0 / 0.7 / 0.3.
//
// LIMITATIONS (theirs): fixed 300 DU ozone, no aerosols/albedo. Validated ±10% only
// for SZA <= 60°; above that it's "a directional low-UV approximation".
// WARNING: tropical ozone is often ~250–280 DU, so real UVI there is a bit HIGHER than
// this formula (≈ +5–10%). Not corrected, to follow their method. Revisit later.
// =============================================================================

import {
  ALTITUDE_UVI_GAIN_PER_KM,
  CLOUD_FACTOR,
  MADRONICH_COEFF,
  MADRONICH_EXPONENT,
  MIN_COS_SZA,
} from "./constants";
import type { CloudCover } from "./types";

/** 2a. Clear-sky sea-level UVI (Madronich 2007). */
export function clearSkyUviSeaLevel(cosSza: number): number {
  if (cosSza <= MIN_COS_SZA) return 0;
  return MADRONICH_COEFF * Math.pow(cosSza, MADRONICH_EXPONENT);
}

/**
 * 2b. Cloud multiplier.
 * [SOURCED] 1.0 (0–20% cover), 0.7 (30–60%), 0.3 (70–100%).
 */
export function cloudFactor(cover: CloudCover): number {
  return CLOUD_FACTOR[cover];
}

/**
 * Helper for later (Open-Meteo cloud_cover %). Their ranges leave gaps (20–30, 60–70);
 * WARNING: the boundaries below are OUR assumption (midpoints of the gaps).
 */
export function cloudCoverPercentToCategory(percent: number): CloudCover {
  if (percent <= 25) return "clear";
  if (percent <= 65) return "partly";
  return "overcast";
}

/**
 * 2c. Altitude multiplier — NOT in their method (our extension, default 0 m = 1.0).
 * Direction: higher altitude → more UV → shorter vitamin D time AND shorter burn time.
 */
export function altitudeFactor(altitudeM: number): number {
  return 1 + (ALTITUDE_UVI_GAIN_PER_KM * Math.max(0, altitudeM)) / 1000;
}

/**
 * 2d. Combined UVI.
 *  - uviClear:   clear-sky (altitude included) — used for the spectral ratio R in step 3,
 *                because their method evaluates R on clear-sky UVI ("clouds do not shift
 *                SZA or selectively deplete UV-B relative to UV-A").
 *  - uviAmbient: with clouds — used for ALL doses and for the burn limit.
 */
export function estimateUvi(
  cosSza: number,
  altitudeM: number,
  cover: CloudCover,
): { uviClear: number; uviAmbient: number } {
  const uviClear = clearSkyUviSeaLevel(cosSza) * altitudeFactor(altitudeM);
  return { uviClear, uviAmbient: uviClear * cloudFactor(cover) };
}