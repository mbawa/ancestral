/**
 * Self-check for the dataset resolver (no database needed): `npm run check:datasets`.
 * Builds a small food with several datasets and asserts the rules.
 */
import { BEST, chooseValues, primaryDataset, sharedSources, sourceOptions } from "./datasets";
import type { Food, FoodDataset } from "@/data/types";

let failed = 0;
const eq = (cond: boolean, msg: string) => {
  if (!cond) {
    failed++;
    console.error("FAIL:", msg);
  }
};

const ds = (id: number, slug: string, tier: number, values: [string, number | null][], extra: Partial<FoodDataset> = {}): FoodDataset => ({
  id, sourceSlug: slug, sourceTitle: slug.toUpperCase(), sourceYear: 2020, sourceType: tier === 9 ? "internal_placeholder" : "peer_reviewed",
  sourceTier: tier, matchQuality: "exact", basis: "per_100g", isPinned: false,
  values: values.map(([nutrientId, amount]) => ({ nutrientId, amount, valueStatus: "measured" as const })),
  ...extra,
});
const food = (id: number, datasets: FoodDataset[]): Food => ({
  id, slug: `f${id}`, name: `Food ${id}`, categoryId: 1, overview: "", highlightNutrientIds: [], relatedFoodIds: [], datasets,
});

const usda = ds(1, "usda", 1, [["calcium", 113], ["protein", 3.2]]);
const paper = ds(2, "paper", 2, [["calcium", 140], ["vitamin-k2", 0.9], ["cla", 0.05]]);
const placeholder = ds(3, "illustrative-seed", 9, [["calcium", 100], ["lectins", null]]);
const f = food(1, [placeholder, paper, usda]);

// Best available: strongest tier wins per nutrient; gaps are filled from other datasets.
const best = chooseValues(f, BEST);
eq(best.get("calcium")?.sourceSlug === "usda", "calcium comes from the tier-1 source");
eq(best.get("calcium")?.amount === 113, "calcium amount from usda");
eq(best.get("vitamin-k2")?.sourceSlug === "paper", "K2 gap filled from the paper");
eq(best.get("cla")?.sourceSlug === "paper", "CLA gap filled from the paper");
eq(best.get("calcium")?.observationCount === 3, "three sources report calcium");
eq(best.get("calcium")?.alternatives?.length === 2, "two alternatives listed");
eq(best.get("calcium")?.fromPrimary === true, "calcium is from the primary dataset");
eq(best.get("vitamin-k2")?.fromPrimary === false, "K2 is from a non-primary dataset (marker shown)");
// measured 140 vs 100: spread is 28.6 % of the largest, above the 25 % threshold
eq(best.get("calcium")?.hasConflict === true, "calcium measured values conflict (>25 % spread)");
eq(best.get("protein")?.hasConflict === false, "a single measured value is not a conflict");

// Single dataset: only that dataset's values, no markers.
const only = chooseValues(f, "ds:2");
eq(only.has("protein") === false, "paper has no protein, so none is shown");
eq(only.get("calcium")?.amount === 140, "single dataset calcium is the paper's");
eq(only.get("calcium")?.fromPrimary === true, "no marker in single-source view");
eq(chooseValues(f, "src:usda").get("calcium")?.amount === 113, "src: choice works");
eq(chooseValues(f, "ds:999").get("calcium")?.sourceSlug === "usda", "unknown choice falls back to best");

// Pin overrides the automatic ranking.
const pinned = food(2, [usda, { ...paper, isPinned: true }]);
eq(primaryDataset(pinned)?.id === 2, "pinned dataset is the primary one");
eq(chooseValues(pinned).get("calcium")?.sourceSlug === "paper", "pin wins over a stronger tier");

// Null amount is kept as null, never turned into zero.
eq(best.get("lectins")?.amount === null, "null amount stays null");

// Options.
const opts = sourceOptions(f);
eq(opts[0].value === BEST && opts.length === 4, "dropdown has All sources + 3 datasets");
eq(opts[1].value === "ds:1", "options are ranked (usda first)");

// Shared sources: only real sources both foods have; placeholders are excluded.
const other = food(3, [ds(10, "paper", 2, [["calcium", 120], ["vitamin-k2", 0.2], ["cla", 0.01], ["protein", 3], ["zinc", 1], ["iron", 1], ["magnesium", 1]]), ds(11, "illustrative-seed", 9, [["calcium", 1]])]);
const rich = food(4, [ds(12, "paper", 2, [["calcium", 140], ["vitamin-k2", 0.9], ["cla", 0.05], ["protein", 3], ["zinc", 1], ["iron", 1], ["magnesium", 1]]), ds(13, "illustrative-seed", 9, [["calcium", 1]])]);
const shared = sharedSources(other, rich);
eq(shared.length === 1 && shared[0].slug === "paper", "only the paper is shared (placeholder excluded)");
eq(shared[0].overlap === 7 && shared[0].headToHead === true, "7 shared rows => head-to-head");
eq(sharedSources(f, other).length === 1, "foods sharing the paper find it");

if (failed) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
console.log("OK: dataset resolver checks passed");