import { SECTIONS } from "@/data/nutrients";
import { interpret, NO_PILL_IDS } from "@/data/interpretation";
import type { Food, NutrientDef, ResolvedNutrient, ResolvedSection } from "@/data/types";

/** Compact, readable number formatting (en-US so server and client agree). */
export function formatNumber(n: number): string {
  const abs = Math.abs(n);
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : 2;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(n);
}

export function formatAmount(amount: number, unit: string): string {
  return unit ? `${formatNumber(amount)} ${unit}` : formatNumber(amount);
}

export function formatPercent(pct: number): string {
  return pct > 0 && pct < 1 ? "<1%" : `${Math.round(pct).toLocaleString("en-US")}%`;
}

/** Join a food's values with the nutrient definitions (one row per definition, in order). */
export function resolveNutrients(food: Food, defs: NutrientDef[]): ResolvedNutrient[] {
  const byId = new Map(food.nutrients.map((n) => [n.nutrientId, n]));
  return defs.map((def) => {
    const value = byId.get(def.id);
    const amount = value?.amount ?? null;
    const level = value?.level ?? (NO_PILL_IDS.has(def.id) ? undefined : interpret(def, amount));
    const hasPct = amount !== null && def.reference !== undefined;
    return {
      def,
      amount,
      level,
      percentOfReference: hasPct ? (amount / def.reference!.amount) * 100 : undefined,
      referenceLabel: def.reference?.label,
      basis: value?.basis,
      valueStatus: value?.valueStatus,
      sourceSlug: value?.sourceSlug,
      sourceType: value?.sourceType,
      observationCount: value?.observationCount,
      hasConflict: value?.hasConflict,
    };
  });
}

/** Group resolved nutrients into the fixed section order. */
export function resolveSections(food: Food, defs: NutrientDef[]): ResolvedSection[] {
  const rows = resolveNutrients(food, defs);
  return SECTIONS.map((s) => ({
    id: s.id,
    title: s.title,
    rows: rows.filter((r) => r.def.section === s.id),
  })).filter((s) => s.rows.length > 0);
}

/** Highlights chosen by the food's data. Skips nutrients without a known amount. */
export function resolveHighlights(food: Food, defs: NutrientDef[]): ResolvedNutrient[] {
  const rows = new Map(resolveNutrients(food, defs).map((r) => [r.def.id, r]));
  return food.highlightNutrientIds
    .slice(0, 3)
    .map((id) => rows.get(id))
    .filter((r): r is ResolvedNutrient => !!r && r.amount !== null);
}