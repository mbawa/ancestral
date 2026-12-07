import { asc, eq } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import * as schema from "./schema";
import type {
  Food, FoodCategory, FoodNutrientValue, FoodSources, InterpretationLevel, NutrientDef,
  NutrientIconKey, ObservationBasis, SectionId, Classification, ValueStatus,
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

const BASIS_TEXT: Record<ObservationBasis, string> = {
  per_100g: "Per 100 g of the food as consumed.",
  per_100ml: "Per 100 ml of the food as consumed.",
  per_100g_dry_matter: "Per 100 g of dry matter.",
};

/**
 * Loads everything the food pages need and assembles the UI shapes
 * (`Food`, `NutrientDef`, ...). Plain, serialisable output with no Next.js
 * dependency, so it can be cached by the data layer and also run by scripts.
 * Fine for a few hundred foods; move to per-food queries if the catalogue grows much larger.
 */
export async function loadCatalog(db: Db): Promise<Catalog> {
  const [groups, nutrientRows, refRows, foodRows, relRows, highlightRows, currentRows, sourceRows, rivalRows] =
    await Promise.all([
      db.select().from(schema.foodGroups).orderBy(asc(schema.foodGroups.sortOrder), asc(schema.foodGroups.id)),
      db.select().from(schema.nutrients).orderBy(asc(schema.nutrients.sortOrder), asc(schema.nutrients.id)),
      db.select().from(schema.nutrientReferences),
      db.select().from(schema.foods).where(eq(schema.foods.status, "published")).orderBy(asc(schema.foods.id)),
      db.select().from(schema.foodRelations).orderBy(asc(schema.foodRelations.foodId), asc(schema.foodRelations.rank)),
      db.select().from(schema.foodHighlights).orderBy(asc(schema.foodHighlights.foodId), asc(schema.foodHighlights.rank)),
      db.select().from(schema.foodNutrientCurrent),
      db.select().from(schema.sources),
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

  const sourceById = new Map(sourceRows.map((s) => [s.id, s]));
  const publishedIds = new Set(foodRows.map((f) => f.id));

  // ---- Foods ----
  const foods: Food[] = foodRows.map((f) => {
    const current = currentRows.filter((o) => o.foodId === f.id);

    const nutrientsList: FoodNutrientValue[] = current
      .map((o) => ({ o, slug: nutrientSlugById.get(o.nutrientId)! }))
      .map(({ o, slug }) => ({
        nutrientId: slug,
        amount: o.amount,
        ...(o.qualitativeLevel ? { level: o.qualitativeLevel as InterpretationLevel } : {}),
        basis: o.basis as ObservationBasis,
        valueStatus: o.valueStatus as ValueStatus,
        sourceSlug: o.sourceSlug,
        sourceTier: o.sourceTier,
        sourceType: o.sourceType,
        matchQuality: o.matchQuality as "exact" | "approximate",
        observationCount: o.observationCount,
        hasConflict: o.hasConflict,
      }));

    // Sources card: derived from the observations actually shown.
    const usedSources = [...new Set(current.map((o) => o.sourceId))]
      .map((id) => sourceById.get(id))
      .filter((s): s is NonNullable<typeof s> => !!s);
    const placeholders = usedSources.filter((s) => s.sourceType === "internal_placeholder");
    const real = usedSources.filter((s) => s.sourceType !== "internal_placeholder");
    const bases = [...new Set(current.map((o) => BASIS_TEXT[o.basis as ObservationBasis]))];
    const illustrative = placeholders.length > 0 || current.length === 0;

    const sources: FoodSources = {
      dataStatus: illustrative ? "illustrative" : "verified",
      basis: bases.length ? bases.join(" ") : BASIS_TEXT.per_100g,
      methodology: illustrative
        ? placeholders.map((s) => s.notes).filter(Boolean).join(" ") || "No published nutrient observations yet."
        : "Each value comes from the source listed below. Where several sources report the same nutrient, the highest-evidence source is shown.",
      references: real.map((s) => ({
        label: [s.authorOrOrg, s.year ? `(${s.year})` : null, s.title].filter(Boolean).join(" "),
        ...(s.url ? { url: s.url } : {}),
      })),
    };

    return {
      id: f.id,
      slug: f.slug,
      name: f.name,
      ...(f.tagline ? { tagline: f.tagline } : {}),
      categoryId: f.primaryGroupId,
      overview: f.overview,
      ...(f.overviewMore ? { overviewMore: f.overviewMore } : {}),
      ...(f.safetyNote ? { safetyNote: f.safetyNote } : {}),
      highlightNutrientIds: highlightRows
        .filter((h) => h.foodId === f.id)
        .map((h) => nutrientSlugById.get(h.nutrientId)!)
        .slice(0, 3),
      nutrients: nutrientsList,
      relatedFoodIds: relRows
        .filter((r) => r.foodId === f.id && publishedIds.has(r.relatedFoodId))
        .map((r) => r.relatedFoodId),
      sources,
    };
  });

  const rivals = rivalRows
    .filter((r) => publishedIds.has(r.foodAId) && publishedIds.has(r.foodBId))
    .map((r) => ({ foodAId: r.foodAId, foodBId: r.foodBId }));

  return { foods, nutrients, categories, rivals };
}