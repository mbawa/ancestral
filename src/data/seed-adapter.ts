import type { DatasetValue, Food, FoodDataset, SeedFood } from "./types";

export const PLACEHOLDER_SOURCE_SLUG = "illustrative-seed";

/**
 * Turns a static seed food into the UI `Food` shape with ONE placeholder
 * dataset, exactly as the seed script stores it. Used by `db:verify` to prove
 * the database reproduces the prototype data.
 */
export function seedFoodToFood(seed: SeedFood): Food {
  const values: DatasetValue[] = [];
  for (const n of seed.nutrients) {
    if (n.amount === null && !n.level) continue; // no data: no row
    values.push({
      nutrientId: n.nutrientId,
      valueStatus: n.amount === null ? "qualitative_only" : "estimated",
      amount: n.amount,
      ...(n.level ? { level: n.level } : {}),
    });
  }
  const dataset: FoodDataset = {
    id: -seed.id,
    sourceSlug: PLACEHOLDER_SOURCE_SLUG,
    sourceTitle: "Illustrative placeholder values (prototype seed)",
    sourceNotes: seed.sources.methodology,
    sourceType: "internal_placeholder",
    sourceTier: 9,
    matchQuality: "exact",
    basis: "per_100g",
    isPinned: false,
    values,
  };
  const { nutrients: _nutrients, sources: _sources, ...rest } = seed;
  void _nutrients;
  void _sources;
  return { ...rest, datasets: [dataset] };
}