import type { DatasetValue, Food, FoodDataset, FoodNutrientValue } from "@/data/types";

/**
 * Chooses which dataset's value each nutrient shows. Pure functions with no
 * server or database dependency, so the same rules run on the server and in
 * the browser (source dropdown).
 *
 * A "choice" is one of:
 *   "best"        every dataset, best value per nutrient (default)
 *   "ds:<id>"     one dataset only
 *   "src:<slug>"  the datasets of one source only
 * An unknown choice falls back to "best".
 */

export const BEST = "best";

/** Minimum rows two foods must share in one source to call it head-to-head data. */
export const HEAD_TO_HEAD_MIN_ROWS = 6;

const STATUS_RANK: Record<string, number> = { measured: 0, estimated: 1, qualitative_only: 2, below_detection: 3 };
const MATCH_RANK: Record<string, number> = { exact: 0, approximate: 1, broader: 2 };

const yearOf = (d: FoodDataset) => d.sourceYear ?? 0;

/** Pinned first, then stronger evidence tier, better match, newer source, newer dataset. */
function compareDatasets(a: FoodDataset, b: FoodDataset): number {
  return (
    Number(b.isPinned) - Number(a.isPinned) ||
    a.sourceTier - b.sourceTier ||
    MATCH_RANK[a.matchQuality] - MATCH_RANK[b.matchQuality] ||
    yearOf(b) - yearOf(a) ||
    b.id - a.id
  );
}

interface Candidate {
  dataset: FoodDataset;
  value: DatasetValue;
}

/** Per nutrient: pinned, tier, value status, match quality, source year, newest dataset. */
function compareCandidates(a: Candidate, b: Candidate): number {
  return (
    Number(b.dataset.isPinned) - Number(a.dataset.isPinned) ||
    a.dataset.sourceTier - b.dataset.sourceTier ||
    STATUS_RANK[a.value.valueStatus] - STATUS_RANK[b.value.valueStatus] ||
    MATCH_RANK[a.dataset.matchQuality] - MATCH_RANK[b.dataset.matchQuality] ||
    yearOf(b.dataset) - yearOf(a.dataset) ||
    b.dataset.id - a.dataset.id
  );
}

export function rankedDatasets(food: Food): FoodDataset[] {
  return [...food.datasets].sort(compareDatasets);
}

/** The food's main dataset: the one every row is measured against for "from another source" markers. */
export function primaryDataset(food: Food): FoodDataset | undefined {
  return rankedDatasets(food)[0];
}

function datasetsForChoice(food: Food, choice: string): FoodDataset[] {
  if (choice.startsWith("ds:")) {
    const id = Number(choice.slice(3));
    const match = food.datasets.filter((d) => d.id === id);
    if (match.length) return match;
  } else if (choice.startsWith("src:")) {
    const slug = choice.slice(4);
    const match = food.datasets.filter((d) => d.sourceSlug === slug);
    if (match.length) return match;
  }
  return food.datasets;
}

/** Best value per nutrient (keyed by nutrient slug) for the given choice. */
export function chooseValues(food: Food, choice: string = BEST): Map<string, FoodNutrientValue> {
  const pool = datasetsForChoice(food, choice);
  const primary = primaryDataset(food);
  const single = pool.length === 1 && pool.length !== food.datasets.length;

  const byNutrient = new Map<string, Candidate[]>();
  for (const dataset of pool) {
    for (const value of dataset.values) {
      const list = byNutrient.get(value.nutrientId) ?? [];
      list.push({ dataset, value });
      byNutrient.set(value.nutrientId, list);
    }
  }

  const out = new Map<string, FoodNutrientValue>();
  for (const [nutrientId, list] of byNutrient) {
    list.sort(compareCandidates);
    const { dataset, value } = list[0];
    const measured = list
      .filter((c) => c.value.valueStatus === "measured" && c.value.amount !== null)
      .map((c) => c.value.amount as number);
    const max = Math.max(...measured);
    const min = Math.min(...measured);
    out.set(nutrientId, {
      nutrientId,
      amount: value.amount,
      ...(value.level ? { level: value.level } : {}),
      basis: dataset.basis,
      valueStatus: value.valueStatus,
      sourceSlug: dataset.sourceSlug,
      sourceTitle: dataset.sourceTitle,
      sourceTier: dataset.sourceTier,
      sourceType: dataset.sourceType,
      matchQuality: dataset.matchQuality,
      observationCount: list.length,
      hasConflict: measured.length > 1 && max > 0 && (max - min) / max > 0.25,
      // Rows from the main dataset (or any single-source view) carry no "other source" marker.
      fromPrimary: single || !primary || dataset.id === primary.id,
      alternatives: list.slice(1).map((c) => ({
        sourceSlug: c.dataset.sourceSlug,
        sourceTitle: c.dataset.sourceTitle,
        valueStatus: c.value.valueStatus,
        amount: c.value.amount,
        ...(c.value.level ? { level: c.value.level } : {}),
      })),
    });
  }
  return out;
}

export interface SourceOption {
  value: string;
  label: string;
}

function citation(d: FoodDataset): string {
  return [d.sourceTitle, d.sourceYear ? `(${d.sourceYear})` : null].filter(Boolean).join(" ");
}

/** Options for the detail-page dropdown: "All sources" plus one per dataset. */
export function sourceOptions(food: Food): SourceOption[] {
  const ranked = rankedDatasets(food);
  const titleCount = new Map<string, number>();
  for (const d of ranked) titleCount.set(citation(d), (titleCount.get(citation(d)) ?? 0) + 1);
  return [
    { value: BEST, label: "All sources (best available)" },
    ...ranked.map((d) => ({
      value: `ds:${d.id}`,
      label: titleCount.get(citation(d))! > 1 && d.locator ? `${citation(d)}, ${d.locator}` : citation(d),
    })),
  ];
}

export interface SharedSource {
  slug: string;
  title: string;
  year?: number;
  tier: number;
  /** Nutrients both foods have an amount for in this source. */
  overlap: number;
  /** A peer-reviewed or reference source that covers enough shared rows. */
  headToHead: boolean;
}

/** Real sources (not placeholders) that both foods have a dataset from. */
export function sharedSources(a: Food, b: Food): SharedSource[] {
  const bySlug = new Map(b.datasets.map((d) => [d.sourceSlug, d]));
  const seen = new Set<string>();
  const out: SharedSource[] = [];
  for (const da of rankedDatasets(a)) {
    if (seen.has(da.sourceSlug) || da.sourceType === "internal_placeholder") continue;
    if (!bySlug.has(da.sourceSlug)) continue;
    seen.add(da.sourceSlug);
    const choice = `src:${da.sourceSlug}`;
    const va = chooseValues(a, choice);
    const vb = chooseValues(b, choice);
    let overlap = 0;
    for (const [id, v] of va) if (v.amount !== null && vb.get(id)?.amount != null) overlap++;
    out.push({
      slug: da.sourceSlug,
      title: da.sourceTitle,
      year: da.sourceYear,
      tier: da.sourceTier,
      overlap,
      headToHead: da.sourceTier <= 3 && overlap >= HEAD_TO_HEAD_MIN_ROWS,
    });
  }
  return out.sort((x, y) => x.tier - y.tier || y.overlap - x.overlap);
}