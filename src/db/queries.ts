import { asc, eq } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import type {
  Classification, DatasetValue, Food, FoodCategory, FoodDataset, FoodRole, InterpretationLevel,
  MatchQuality, NutrientDef, NutrientIconKey, ObservationBasis, SectionId, ValueStatus,
} from "@/data/types";

/** Any Drizzle Postgres database built with this schema (Neon HTTP in the app, anything in tests). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgDatabase<any, typeof schema>;

export interface Catalog {
  foods: Food[];
  nutrients: NutrientDef[];
  /** Browse groups (used for breadcrumbs and "More from [group]"). */
  categories: FoodCategory[];
  rivals: { foodAId: number; foodBId: number }[];
}

/**
 * Loads everything the food pages need and assembles the UI shapes
 * (`Food`, `NutrientDef`, ...). Plain, serialisable output with no Next.js
 * dependency, so it can be cached by the data layer and also run by scripts.
 * Fine for a few hundred foods; move to per-food queries if the catalogue grows much larger.
 */
export async function loadCatalog(db: Db): Promise<Catalog> {
  const [groups, nutrientRows, refRows, foodRows, relRows, highlightRows, datasetRows, valueRows, rivalRows] =
    await Promise.all([
      db.select().from(schema.foodGroups).orderBy(asc(schema.foodGroups.sortOrder), asc(schema.foodGroups.id)),
      db.select().from(schema.nutrients).orderBy(asc(schema.nutrients.sortOrder), asc(schema.nutrients.id)),
      db.select().from(schema.nutrientReferences),
      db.select().from(schema.foods).where(eq(schema.foods.status, "published")).orderBy(asc(schema.foods.id)),
      db.select().from(schema.foodRelations).orderBy(asc(schema.foodRelations.foodId), asc(schema.foodRelations.rank)),
      db.select().from(schema.foodHighlights).orderBy(asc(schema.foodHighlights.foodId), asc(schema.foodHighlights.rank)),
      db
        .select({ dataset: schema.foodDatasets, source: schema.sources })
        .from(schema.foodDatasets)
        .innerJoin(schema.sources, eq(schema.sources.id, schema.foodDatasets.sourceId))
        .where(eq(schema.foodDatasets.reviewStatus, "published"))
        .orderBy(asc(schema.foodDatasets.id)),
      db.select().from(schema.foodDatasetValues),
      db.select().from(schema.popularRivals).orderBy(asc(schema.popularRivals.rank), asc(schema.popularRivals.id)),
    ]);

  // ---- Nutrient definitions (id = slug, so the UI keeps its string ids) ----
  const nutrientSlugById = new Map(nutrientRows.map((n) => [n.id, n.slug]));
  const nutrients: NutrientDef[] = nutrientRows.map((n) => {
    const refs = refRows.filter((r) => r.nutrientId === n.id);
    const percentRef = refs.find((r) => r.isDefaultPercent);
    const upper = refs.find((r) => r.refType === "ul");
    return {
      id: n.slug,
      name: n.name,
      section: n.section as SectionId,
      unit: n.unit,
      classification: n.classification as Classification,
      iconKey: n.iconKey as NutrientIconKey,
      ...(percentRef ? { reference: { amount: percentRef.amount, label: percentRef.refType.toUpperCase() } } : {}),
      ...(upper ? { upperLimit: { amount: upper.amount, note: upper.note ?? "" } } : {}),
    };
  });

  const categories: FoodCategory[] = groups
    .filter((g) => g.isBrowse)
    .map((g) => ({ id: g.id, slug: g.slug, name: g.name }));

  const publishedIds = new Set(foodRows.map((f) => f.id));

  // ---- Datasets (published only), with their values ----
  const valuesByDataset = new Map<number, DatasetValue[]>();
  for (const v of valueRows) {
    const list = valuesByDataset.get(v.datasetId) ?? [];
    list.push({
      nutrientId: nutrientSlugById.get(v.nutrientId)!,
      valueStatus: v.valueStatus as ValueStatus,
      amount: v.amount,
      ...(v.qualitativeLevel ? { level: v.qualitativeLevel as InterpretationLevel } : {}),
      ...(v.amountMin !== null ? { min: v.amountMin } : {}),
      ...(v.amountMax !== null ? { max: v.amountMax } : {}),
      ...(v.amountSd !== null ? { sd: v.amountSd } : {}),
      ...(v.sampleSize !== null ? { sampleSize: v.sampleSize } : {}),
      ...(v.note ? { note: v.note } : {}),
    });
    valuesByDataset.set(v.datasetId, list);
  }
  const datasetsByFood = new Map<number, FoodDataset[]>();
  for (const { dataset: d, source: s } of datasetRows) {
    const list = datasetsByFood.get(d.foodId) ?? [];
    list.push({
      id: d.id,
      sourceSlug: s.slug,
      sourceTitle: s.title,
      ...(s.authorOrOrg ? { sourceAuthor: s.authorOrOrg } : {}),
      ...(s.year ? { sourceYear: s.year } : {}),
      ...(s.url ? { sourceUrl: s.url } : {}),
      ...(s.notes ? { sourceNotes: s.notes } : {}),
      sourceType: s.sourceType,
      sourceTier: s.evidenceTier,
      ...(d.sourceFoodLabel ? { sourceFoodLabel: d.sourceFoodLabel } : {}),
      matchQuality: d.matchQuality as MatchQuality,
      basis: d.basis as ObservationBasis,
      ...(d.sampleNote ? { sampleNote: d.sampleNote } : {}),
      ...(d.locator ? { locator: d.locator } : {}),
      isPinned: d.isPinned,
      values: valuesByDataset.get(d.id) ?? [],
    });
    datasetsByFood.set(d.foodId, list);
  }

  // ---- Foods ----
  const foods: Food[] = foodRows.map((f) => ({
    id: f.id,
    slug: f.slug,
    name: f.name,
    ...(f.tagline ? { tagline: f.tagline } : {}),
    ...(f.role ? { role: f.role as FoodRole } : {}),
    categoryId: f.primaryGroupId,
    overview: f.overview,
    ...(f.overviewMore ? { overviewMore: f.overviewMore } : {}),
    ...(f.safetyNote ? { safetyNote: f.safetyNote } : {}),
    highlightNutrientIds: highlightRows
      .filter((h) => h.foodId === f.id)
      .map((h) => nutrientSlugById.get(h.nutrientId)!)
      .slice(0, 3),
    datasets: datasetsByFood.get(f.id) ?? [],
    relatedFoodIds: relRows
      .filter((r) => r.foodId === f.id && publishedIds.has(r.relatedFoodId))
      .map((r) => r.relatedFoodId),
  }));

  const rivals = rivalRows
    .filter((r) => publishedIds.has(r.foodAId) && publishedIds.has(r.foodBId))
    .map((r) => ({ foodAId: r.foodAId, foodBId: r.foodBId }));

  return { foods, nutrients, categories, rivals };
}