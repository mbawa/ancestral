import type { InterpretationLevel, NutrientDef } from "./types";

/**
 * Configurable interpretation rules. The React components never decide what
 * "High" means; they only render the `level` they are given.
 *
 * ILLUSTRATIVE THRESHOLDS: placeholders for prototyping, not clinical cut-offs.
 * Replace with source-backed rules before launch.
 */

/** Percent-of-reference thresholds (applies to any nutrient with a reference). */
export const PERCENT_RULE = {
  high: 20, // >= 20 % of reference
  moderate: 10, // >= 10 %
  low: 2, // >= 2 %
  // > 0 but below `low`  -> "trace"
  // exactly 0            -> "none"
} as const;

/** Absolute thresholds (per 100 g) for compounds without a reference value. */
export const ABSOLUTE_RULES: Record<string, { high: number; moderate: number; low: number }> = {
  oxalates: { high: 50, moderate: 20, low: 5 },
  phytates: { high: 200, moderate: 80, low: 20 },
};

/**
 * Returns a level only when a rule exists AND the amount is known.
 * Unknown amount => undefined (never "none").
 */
export function interpret(def: NutrientDef, amount: number | null): InterpretationLevel | undefined {
  if (amount === null) return undefined;

  const abs = ABSOLUTE_RULES[def.id];
  if (abs) {
    if (amount === 0) return "none";
    if (amount >= abs.high) return "high";
    if (amount >= abs.moderate) return "moderate";
    if (amount >= abs.low) return "low";
    return "trace";
  }

  if (def.reference) {
    const pct = (amount / def.reference.amount) * 100;
    if (amount === 0) return "none";
    if (pct >= PERCENT_RULE.high) return "high";
    if (pct >= PERCENT_RULE.moderate) return "moderate";
    if (pct >= PERCENT_RULE.low) return "low";
    return "trace";
  }

  return undefined;
}

/** Nutrients that never get a pill even though they have a reference value. */
export const NO_PILL_IDS = new Set<string>(["energy", "total-fat", "carbohydrate", "saturated-fat", "cholesterol"]);