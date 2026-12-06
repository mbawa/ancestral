/**
 * Static "Popular rivals": curated comparison pairs, stored by food id so they
 * survive slug changes and map directly onto a future DB join table.
 * Every id must exist in FOODS (unknown ids are skipped by the UI).
 */
export interface RivalPair {
  foodAId: number;
  foodBId: number;
}

export const POPULAR_RIVALS: RivalPair[] = [
  { foodAId: 1, foodBId: 2 }, // Raw Cow Milk vs Pasteurized Whole Cow Milk
  { foodAId: 1, foodBId: 3 }, // Raw Cow Milk vs Raw Goat Milk
  { foodAId: 1, foodBId: 4 }, // Raw Cow Milk vs Plain Kefir
  { foodAId: 6, foodBId: 7 }, // Butter vs Ghee
  { foodAId: 9, foodBId: 8 }, // Beef Liver vs Sardines
  { foodAId: 10, foodBId: 11 }, // Almond Milk vs Soy Milk
  { foodAId: 1, foodBId: 11 }, // Raw Cow Milk vs Soy Milk
  { foodAId: 4, foodBId: 5 }, // Plain Kefir vs Plain Greek Yogurt
];