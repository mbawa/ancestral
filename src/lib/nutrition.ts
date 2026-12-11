import { SECTIONS } from "@/data/nutrients";
import { BEST, chooseValues } from "@/lib/datasets";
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

/** A row has something to show: an amount or an explicit level. */
export function hasData(r: ResolvedNutrient): boolean {
  return r.amount !== null || !!r.level;
}

/** True when any value shown comes from placeholder (illustrative) data. */
export function isIllustrative(rows: ResolvedNutrient[]): boolean {
  return rows.some((r) => hasData(r) && r.sourceType === "internal_placeholder");
}

/**
 * Join a food's chosen values with the nutrient definitions
 * (one row per definition, in order). `choice` selects the source scope.
 */
export function resolveNutrients(food: Food, defs: NutrientDef[], choice: string = BEST): ResolvedNutrient[] {
  const chosen = chooseValues(food, choice);
  return defs.map((def) => {
    const value = chosen.get(def.id);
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
      matchQuality: value?.matchQuality,
      sourceSlug: value?.sourceSlug,
      sourceTitle: value?.sourceTitle,
      sourceType: value?.sourceType,
      observationCount: value?.observationCount,
      hasConflict: value?.hasConflict,
      fromPrimary: value?.fromPrimary,
      alternatives: value?.alternatives,
    };
  });
}

/** Group resolved nutrients into the fixed section order. Rows with no data are left out. */
export function resolveSections(food: Food, defs: NutrientDef[], choice: string = BEST): ResolvedSection[] {
  const rows = resolveNutrients(food, defs, choice).filter(hasData);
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