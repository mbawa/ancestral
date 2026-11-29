// =============================================================================
// constants.ts — every number in the model, with its source.
// Legend:  [SOURCED]    value and source are stated on VitaminDcalc's methodology
//          [ASSUMPTION] value is ours or is not stated there. Verify manually.
// Reference method: https://vitamindcalc.com/methodology (reviewed Nov 2026)
// =============================================================================

import type { FitzpatrickType } from "./types";

// ---- Step 2: UV Index -------------------------------------------------------
/** [SOURCED] Madronich (2007): UVI ≈ 12.5 × cos(SZA)^2.42 (300 DU ozone, sea level, clear sky). */
export const MADRONICH_COEFF = 12.5;
export const MADRONICH_EXPONENT = 2.42;
/** [SOURCED] UVI set to zero when cos(SZA) <= 0.1 (SZA ≳ 84°). */
export const MIN_COS_SZA = 0.1;
/** [SOURCED] Madronich fit is validated to ±10% only for SZA <= 60° (cos >= 0.5). */
export const COS_SZA_VALIDATED_MIN = 0.5;
/**
 * [ASSUMPTION — not in their method] Altitude gain. Their limitations section cites
 * WHO "+10–12% per km" and Blumthaler 1997 (18% ±2%/km, clean alpine air).
 * We use the low end, 10%/km. Default altitude is 0, so this has no effect by default.
 */
export const ALTITUDE_UVI_GAIN_PER_KM = 0.1;

/** [SOURCED] Cloud multipliers on ambient UV: clear 1.0, partly 0.7, overcast 0.3. */
export const CLOUD_FACTOR = { clear: 1.0, partly: 0.7, overcast: 0.3 } as const;

// ---- Step 3: UVI → dose -----------------------------------------------------
/** [SOURCED] ISO/CIE 17166:2019, WHO: 1 UVI = 25 mW/m² → 1.5 J/m² per minute. */
export const UVI_TO_J_PER_M2_PER_MIN = 1.5;
/** [SOURCED] McKenzie, Liley & Björn (2009): R = 2 − exp(0.25 − UVIclear / 2.5). */
export const R_A = 2;
export const R_B = 0.25;
export const R_C = 2.5;

// ---- Step 4: vitamin D target (SDD) ----------------------------------------
/** [SOURCED] Webb & Engelsen (2006): 87.6 J/m² CIE-174-weighted UV for Type I (lab lamp). */
export const SDD_TYPE_I_LAB_J_PER_M2 = 87.6;
/** [SOURCED] Dowdy, Sayre & Holick (2010): natural sun is 1.32× more efficient than FS lamps. */
export const NATURAL_SUN_EFFICIENCY = 1.32;
/** [SOURCED] = 87.6 / 1.32 = 66.36 J/m² (they quote 66.36). */
export const SDD_TYPE_I_SUN_J_PER_M2 = SDD_TYPE_I_LAB_J_PER_M2 / NATURAL_SUN_EFFICIENCY;
/** [SOURCED] 1 SDD ≈ 1,000 IU oral-equivalent. */
export const SDD_IU = 1000;
/**
 * [ASSUMPTION] Reference body area of the SDD = 25% BSA (from the SDD definition in
 * Webb & Engelsen 2006, "across 25% body surface area" on their page). We use it as the
 * denominator for linear area scaling. Their page does not give the formula explicitly.
 */
export const SDD_REFERENCE_BSA = 0.25;
/** Selectable targets (default first). 4000 = IOM upper limit — UI should flag it. */
export const TARGET_IU_OPTIONS = [1000, 600, 2000, 4000] as const;
export const DEFAULT_TARGET_IU = 1000;

// ---- Step 5: body geometry & area ------------------------------------------
/** [SOURCED] Pope & Godar (2010) full-cylinder GCF = 0.45 (mid-latitude range 0.42–0.51). */
export const GCF = 0.45;
/**
 * [SOURCED] Area scales linearly up to a plateau of 35% BSA ("conservative modeling
 * plateau", from Bøgh 2011 saturation near ~24% BSA and Jäger 2018).
 */
export const BSA_PLATEAU = 0.35;

// ---- Step 6: skin / melanin -------------------------------------------------
/** [SOURCED] Melanin attenuation 1.00× (Type I) → 1.40× (Type VI), anchored to Young et al. 2020 (VI vs II = 1.3–1.4×). */
export const MELANIN_TYPE_I = 1.0;
export const MELANIN_TYPE_VI = 1.4;

// ---- Step 7: age & BMI ------------------------------------------------------
/** [SOURCED] Chalcraft et al. (2020): ageFactor = 0.87^((age−20)/10) after age 20. */
export const AGE_BASE = 0.87;
export const AGE_REF = 20;
/** [SOURCED] BMI dilution above 25: bmiFactor = 25 / BMI. */
export const BMI_THRESHOLD = 25;

// ---- Step 8: safety ---------------------------------------------------------
/** [SOURCED] Stop strictly before 0.50 MED, using full horizontal ambient irradiance (no GCF). */
export const SAFETY_MED_FRACTION = 0.5;
/**
 * [ASSUMPTION — MED values are NOT on their methodology page] MED in J/m² (CIE erythemal)
 * per Fitzpatrick type. Chosen from the LOW end of commonly published ranges, so burn limits
 * are conservative (shorter safe time). Sanity-checked against McKenzie 2009 (type II ≈ 250).
 * TODO: replace with a cited table (Fitzpatrick 1988 / CIE / Sayre 1981) and compare to their
 * calculator's behaviour.
 */
export const MED_J_PER_M2: Record<FitzpatrickType, number> = {
  1: 200,
  2: 250,
  3: 300,
  4: 400,
  5: 600,
  6: 900,
};

// ---- Step 9: solver ---------------------------------------------------------
/** [ASSUMPTION] Search window. Beyond 4 h we say "insufficient" rather than a silly number. */
export const MAX_SEARCH_MINUTES = 240;

/** [ASSUMPTION] Body-area presets (from our UI spec). NOTE: all >= 35% give the SAME minutes (plateau). */
export const CLOTHING_PRESETS = {
  faceHands: 0.1,
  shortsTee: 0.4,
  swimwear: 0.8,
  fullBody: 1.0,
} as const;