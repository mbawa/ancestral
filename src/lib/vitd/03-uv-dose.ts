// =============================================================================
// STEP 3 — FROM UV INDEX TO UV DOSE
// -----------------------------------------------------------------------------
// (a) UVI → horizontal erythemal dose rate: 1 UVI = 25 mW/m² = 1.5 J/m² per minute
//     (ISO/CIE 17166:2019; WHO).
// (b) Erythemal → vitamin-D-weighted: multiply by R = 2 − exp(0.25 − UVIclear/2.5)
//     (McKenzie, Liley & Björn 2009, parameterising the Fioletov et al. 2009 finding
//     that UVB grows faster than erythemal UV at high sun). Action spectrum: CIE 174:2006.
//
// ⚠ WARNING — R NORMALIZATION NOT VERIFIED. Their page doesn't say what R multiplies.
//   Our reading: R = (CIE-174 vitamin-D-weighted irradiance) / (CIE erythemal irradiance),
//   both in W/m², so vitD_dose = erythemal_dose × R, directly comparable to the 66.36 J/m²
//   target. Check against McKenzie 2009 (Photochem Photobiol 85:88-98). If R was
//   normalised differently, every minute result is off by a constant factor.
// LIMITATION (theirs): Young et al. 2021 suggest the true vitamin D action spectrum peaks
//   ~5 nm lower (~293 nm) than CIE 174. Not modelled.
// =============================================================================

import {
  R_A,
  R_B,
  R_C,
  UVI_TO_J_PER_M2_PER_MIN,
} from "./constants";

/** 3a. Horizontal erythemal dose rate, J/m² per minute. */
export function erythemalDoseRate(uviAmbient: number): number {
  return uviAmbient * UVI_TO_J_PER_M2_PER_MIN;
}

/** 3b. Spectral ratio R (evaluated on CLEAR-SKY UVI). Ranges ≈ 0.72 → 2.0. */
export function vitaminDSpectralRatio(uviClear: number): number {
  return R_A - Math.exp(R_B - uviClear / R_C);
}

/** 3c. Horizontal vitamin-D-weighted dose rate, J/m² per minute. */
export function vitaminDWeightedDoseRate(
  erythemalRate: number,
  uviClear: number,
): number {
  return erythemalRate * vitaminDSpectralRatio(uviClear);
}