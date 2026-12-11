import { SECTIONS } from "@/data/nutrients";
import { BEST } from "@/lib/datasets";
import { hasData, resolveNutrients } from "@/lib/nutrition";
import type { Food, NutrientDef, ResolvedNutrient, SectionId } from "@/data/types";

/** Separator in comparison URLs: /compare/<slug-a>-vs-<slug-b> */
export const PAIR_SEPARATOR = "-vs-";

/** Two amounts within this relative difference (of the larger) count as "similar". */
export const SIMILAR_TOLERANCE = 0.05;

export type CompareFilter = "all" | "differences" | "higher-a" | "higher-b";
export type CompareBasis = "per-100g";

export type RowStatus = "a-higher" | "b-higher" | "similar" | "incomparable";

export interface ComparisonRowData {
  def: NutrientDef;
  a: ResolvedNutrient;
  b: ResolvedNutrient;
  status: RowStatus;
  /** Bar lengths, 0-100, on ONE shared scale. Undefined when not comparable. */
  barA?: number;
  barB?: number;
  /** Short factual comparison. Never says "better"/"worse". */
  difference?: string;
  /** The two values come from different sources (only possible under "best available"). */
  mixedSources?: boolean;
}

export interface ComparisonSectionData {
  id: SectionId;
  title: string;
  rows: ComparisonRowData[];
}

/** "raw-milk-vs-kefir" -> ["raw-milk", "kefir"]; null if malformed. */
export function parsePair(pair: string): [string, string] | null {
  const parts = pair.split(PAIR_SEPARATOR);
  if (parts.length !== 2) return null;
  const [a, b] = parts;
  if (!a || !b || a === b) return null;
  return [a, b];
}

export function pairHref(slugA: string, slugB: string): string {
  return `/compare/${slugA}${PAIR_SEPARATOR}${slugB}`;
}

function formatRatio(r: number): string {
  return r >= 10 ? String(Math.round(r)) : r.toFixed(1).replace(/\.0$/, "");
}

function describeDifference(aAmt: number, bAmt: number, nameA: string, nameB: string): { status: RowStatus; text: string } {
  const hi = Math.max(aAmt, bAmt);
  const lo = Math.min(aAmt, bAmt);
  if (hi === lo || (hi - lo) / hi <= SIMILAR_TOLERANCE) {
    return { status: "similar", text: "Similar amounts" };
  }
  const aHigher = aAmt > bAmt;
  const hiName = aHigher ? nameA : nameB;
  const status: RowStatus = aHigher ? "a-higher" : "b-higher";
  if (lo === 0) return { status, text: `Only ${hiName} contains any` };
  const ratio = hi / lo;
  if (ratio >= 2) return { status, text: `${hiName} contains ${formatRatio(ratio)}× as much` };
  return { status, text: `${hiName} contains ${Math.round((ratio - 1) * 100)}% more` };
}

/**
 * One data structure feeds BOTH the mobile stacked rows and the desktop table.
 * `choice` is "best" (best value per nutrient, per food) or "src:<slug>" (one
 * shared source for both foods).
 */
export function buildComparison(
  foodA: Food,
  foodB: Food,
  defs: NutrientDef[],
  choice: string = BEST,
): ComparisonSectionData[] {
  const resA = resolveNutrients(foodA, defs, choice);
  const resB = resolveNutrients(foodB, defs, choice);

  const rows: ComparisonRowData[] = resA.flatMap((a, i): ComparisonRowData[] => {
    const b = resB[i];
    // Nothing known on either side: leave the row out entirely.
    if (!hasData(a) && !hasData(b)) return [];
    const aAmt = a.amount;
    const bAmt = b.amount;
    // Not comparable: missing data (never treated as zero), different bases
    // (e.g. per 100 g vs per 100 ml), or a source that only loosely matches the food.
    const looseMatch = (a.matchQuality && a.matchQuality !== "exact") || (b.matchQuality && b.matchQuality !== "exact");
    if (aAmt === null || bAmt === null || (a.basis && b.basis && a.basis !== b.basis) || looseMatch) {
      return [{ def: a.def, a, b, status: "incomparable" as const }];
    }
    const { status, text } = describeDifference(aAmt, bAmt, foodA.name, foodB.name);
    const max = Math.max(aAmt, bAmt);
    return [
      {
        def: a.def,
        a,
        b,
        status,
        barA: max > 0 ? (aAmt / max) * 100 : 0,
        barB: max > 0 ? (bAmt / max) * 100 : 0,
        difference: text,
        mixedSources: !!a.sourceSlug && !!b.sourceSlug && a.sourceSlug !== b.sourceSlug,
      },
    ];
  });

  return SECTIONS.map((s) => ({
    id: s.id,
    title: s.title,
    rows: rows.filter((r) => r.def.section === s.id),
  })).filter((s) => s.rows.length > 0);
}

export function rowMatchesFilter(row: ComparisonRowData, filter: CompareFilter): boolean {
  switch (filter) {
    case "all":
      return true;
    case "differences":
      return row.status === "a-higher" || row.status === "b-higher";
    case "higher-a":
      return row.status === "a-higher";
    case "higher-b":
      return row.status === "b-higher";
  }
}

export function filterSections(sections: ComparisonSectionData[], filter: CompareFilter): ComparisonSectionData[] {
  return sections
    .map((s) => ({ ...s, rows: s.rows.filter((r) => rowMatchesFilter(r, filter)) }))
    .filter((s) => s.rows.length > 0);
}

export function countRows(sections: ComparisonSectionData[]): number {
  return sections.reduce((n, s) => n + s.rows.length, 0);
}