// =============================================================================
// STEP 7 — AGE AND BMI ADJUSTMENTS
// -----------------------------------------------------------------------------
// Age (Chalcraft et al. 2020): ageFactor = 0.87^((age − 20)/10) after 20 (≈ 0.50 at 70).
// BMI (Ekwaru 2014; Drincic 2012; Wortsman 2000; Roizen 2019; Tobias 2023):
//   bmiFactor = 25 / BMI for BMI > 25, else 1.00; applied only for age >= 20 and when
//   weight AND height are supplied. Otherwise 1.00.
//
// LIMITATIONS: BMI overestimates adiposity in muscular people. Age curve is a
// regression, not individual skin biology. Both are "fine-tune" controls; defaults and
// their effect on the output are documented in 00-inputs.ts.
// =============================================================================

import { AGE_BASE, AGE_REF, BMI_THRESHOLD } from "./constants";

export function ageFactor(age: number): number {
  if (age <= AGE_REF) return 1;
  return Math.pow(AGE_BASE, (age - AGE_REF) / 10);
}

export function computeBmi(
  weightKg?: number,
  heightCm?: number,
): number | undefined {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return undefined;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function bmiFactor(bmi: number | undefined, age: number): number {
  if (bmi === undefined || age < 20) return 1;
  return bmi > BMI_THRESHOLD ? BMI_THRESHOLD / bmi : 1;
}