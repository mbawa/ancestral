// =============================================================================
// STEP 4 — THE VITAMIN D TARGET (Standard Vitamin D Dose, SDD)
// -----------------------------------------------------------------------------
// 1 SDD ≈ 1,000 IU oral-equivalent. Webb & Engelsen (2006): 87.6 J/m² of CIE-174
// weighted UV for Type I with lab lamps; ÷ 1.32 for natural sunlight (Dowdy, Sayre &
// Holick 2010) → 66.36 J/m² for Type I.
//
// ⚠ WARNING — the page says "exposed area scales linearly up to a 35% plateau" but does not
//   print the IU formula. Our reconstruction:
//     IU = 1000 × (bodyDose / 66.36) × (areaEff / 0.25) ÷ melanin × ageFactor × bmiFactor
//   with 0.25 = the SDD's reference area (ASSUMPTION; see constants.ts). If their
//   calculator behaves differently, check this function first.
// LIMITATION: the 1,000 IU figure is a modelling benchmark, not a prescription. No
//   previtamin D3 photodegradation/plateau, no sunscreen, no glass.
// =============================================================================

import {
  SDD_IU,
  SDD_REFERENCE_BSA,
  SDD_TYPE_I_SUN_J_PER_M2,
} from "./constants";

export interface IuFactors {
  /** effective exposed area fraction after the 35% plateau (step 5) */
  areaEff: number;
  /** melanin factor, >= 1 (step 6) */
  melanin: number;
  /** age factor, <= 1 (step 7) */
  age: number;
  /** BMI factor, <= 1 (step 7) */
  bmi: number;
}

/** Convert a body-level vitamin-D-weighted dose (J/m², already × GCF) into IU. */
export function doseToIU(bodyDoseJPerM2: number, f: IuFactors): number {
  const sdds = bodyDoseJPerM2 / SDD_TYPE_I_SUN_J_PER_M2; // fraction of one Type I SDD
  return (SDD_IU * sdds * (f.areaEff / SDD_REFERENCE_BSA) * f.age * f.bmi) / f.melanin;
}