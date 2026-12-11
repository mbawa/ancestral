import { eq } from "drizzle-orm";
import * as schema from "./schema";
import { loadCatalog, type Db } from "./queries";
import { FOODS, CATEGORIES } from "@/data/foods";
import { NUTRIENTS } from "@/data/nutrients";
import { POPULAR_RIVALS } from "@/data/comparisons";
import { PLACEHOLDER_SOURCE_SLUG, seedFoodToFood } from "@/data/seed-adapter";
import { resolveSections } from "@/lib/nutrition";
import { buildComparison } from "@/lib/compare";
import type { Food, NutrientDef } from "@/data/types";

/**
 * Checks that the database still reproduces the static prototype data exactly
 * (judged through the placeholder source only, so adding real sources later
 * does not break it) and that the structural rules hold.
 * Returns a list of failures; empty = everything passed.
 */
export async function verifyDatabase(db: Db): Promise<{ checks: number; failures: string[] }> {
  const failures: string[] = [];
  let checks = 0;
  const expect = (ok: boolean, message: string) => {
    checks++;
    if (!ok) failures.push(message);
  };
  const SEED_CHOICE = `src:${PLACEHOLDER_SOURCE_SLUG}`;

  const catalog = await loadCatalog(db);
  const dbBySlug = new Map(catalog.foods.map((f) => [f.slug, f]));
  const dbSlugById = new Map(catalog.foods.map((f) => [f.id, f.slug]));
  const staticSlugById = new Map(FOODS.map((f) => [f.id, f.slug]));
  const dbCategoryName = new Map(catalog.categories.map((c) => [c.id, c.name]));
  const staticCategoryName = new Map(CATEGORIES.map((c) => [c.id, c.name]));
  const seedFoods = FOODS.map(seedFoodToFood);

  expect(catalog.foods.length >= FOODS.length, `food count: db ${catalog.foods.length} vs static ${FOODS.length}`);
  expect(catalog.nutrients.length === NUTRIENTS.length, `nutrient count: db ${catalog.nutrients.length} vs static ${NUTRIENTS.length}`);

  // ---- 1. Field-by-field equivalence ------------------------------------------------
  for (const s of seedFoods) {
    const d = dbBySlug.get(s.slug);
    if (!d) {
      expect(false, `missing in db: ${s.slug}`);
      continue;
    }
    const at = (what: string) => `${s.slug}: ${what}`;
    expect(d.name === s.name, at("name"));
    expect((d.tagline ?? null) === (s.tagline ?? null), at("tagline"));
    expect(d.overview === s.overview, at("overview"));
    expect((d.overviewMore ?? null) === (s.overviewMore ?? null), at("overviewMore"));
    expect((d.safetyNote ?? null) === (s.safetyNote ?? null), at("safetyNote"));
    expect(dbCategoryName.get(d.categoryId) === staticCategoryName.get(s.categoryId), at("category name"));
    expect(JSON.stringify(d.highlightNutrientIds) === JSON.stringify(s.highlightNutrientIds), at("highlights"));
    expect(
      JSON.stringify(d.relatedFoodIds.map((id) => dbSlugById.get(id))) ===
        JSON.stringify(s.relatedFoodIds.map((id) => staticSlugById.get(id))),
      at("related foods"),
    );

    const dbDataset = d.datasets.find((x) => x.sourceSlug === PLACEHOLDER_SOURCE_SLUG);
    expect(!!dbDataset, at("placeholder dataset missing"));
    if (!dbDataset) continue;
    expect(dbDataset.sourceNotes === s.datasets[0].sourceNotes, at("placeholder methodology text"));
    const dbValues = new Map(dbDataset.values.map((n) => [n.nutrientId, n]));
    const seedValues = new Map(s.datasets[0].values.map((n) => [n.nutrientId, n]));
    for (const [id, sv] of seedValues) {
      const dv = dbValues.get(id);
      const same =
        !!dv &&
        dv.valueStatus === sv.valueStatus &&
        (dv.amount === null ? sv.amount === null : sv.amount !== null && Math.abs(dv.amount - sv.amount) < 1e-9) &&
        dv.level === sv.level;
      expect(same, at(`${id} value`));
    }
    for (const id of dbValues.keys()) expect(seedValues.has(id), at(`unexpected extra value ${id}`));
  }

  // ---- 2. Rendered output equivalence (sections and comparisons) ----------------------
  const simplifySections = (food: Food, defs: NutrientDef[]) =>
    JSON.stringify(
      resolveSections(food, defs, SEED_CHOICE).map((sec) => ({
        id: sec.id,
        rows: sec.rows.map((r) => ({
          id: r.def.id, name: r.def.name, unit: r.def.unit, cls: r.def.classification,
          ref: r.def.reference ?? null, ul: r.def.upperLimit ?? null,
          amount: r.amount, level: r.level ?? null,
          pct: r.percentOfReference === undefined ? null : Math.round(r.percentOfReference * 1e6) / 1e6,
        })),
      })),
    );
  for (const s of seedFoods) {
    const d = dbBySlug.get(s.slug);
    if (d) expect(simplifySections(d, catalog.nutrients) === simplifySections(s, NUTRIENTS), `${s.slug}: rendered sections differ`);
  }

  const simplifyComparison = (a: Food, b: Food, defs: NutrientDef[]) =>
    JSON.stringify(
      buildComparison(a, b, defs, SEED_CHOICE).map((sec) => ({
        id: sec.id,
        rows: sec.rows.map((r) => [r.def.id, r.status, r.barA ?? null, r.barB ?? null, r.difference ?? null]),
      })),
    );
  const seedById = new Map(seedFoods.map((f) => [f.id, f]));
  for (const r of POPULAR_RIVALS) {
    const sa = seedById.get(r.foodAId)!;
    const sb = seedById.get(r.foodBId)!;
    const da = dbBySlug.get(sa.slug);
    const db_ = dbBySlug.get(sb.slug);
    if (da && db_) {
      expect(simplifyComparison(da, db_, catalog.nutrients) === simplifyComparison(sa, sb, NUTRIENTS), `comparison ${sa.slug} vs ${sb.slug} differs`);
    }
  }
  const pairKey = (a: string, b: string) => `${a}|${b}`;
  const dbPairs = catalog.rivals.map((r) => pairKey(dbSlugById.get(r.foodAId)!, dbSlugById.get(r.foodBId)!));
  const staticPairs = POPULAR_RIVALS.map((r) => pairKey(staticSlugById.get(r.foodAId)!, staticSlugById.get(r.foodBId)!));
  expect(staticPairs.every((p) => dbPairs.includes(p)), `popular rivals missing: ${dbPairs.join(", ")}`);

  // ---- 3. Structural rules --------------------------------------------------------------
  const groups = await db.select().from(schema.foodGroups);
  const groupById = new Map(groups.map((g) => [g.id, g]));
  for (const g of groups) {
    let depth = 1;
    let cursor = g.parentId ? groupById.get(g.parentId) : undefined;
    const seen = new Set([g.id]);
    while (cursor) {
      expect(!seen.has(cursor.id), `group cycle at ${g.slug}`);
      if (seen.has(cursor.id)) break;
      seen.add(cursor.id);
      depth++;
      cursor = cursor.parentId ? groupById.get(cursor.parentId) : undefined;
    }
    expect(depth <= 3, `group ${g.slug} is deeper than 3 levels`);
  }

  const foodRows = await db.select().from(schema.foods);
  const members = await db.select().from(schema.foodGroupMembers);
  for (const f of foodRows) {
    const primary = groupById.get(f.primaryGroupId);
    expect(!!primary?.isBrowse, `${f.slug}: primary group must be a browse group`);
    expect(members.some((m) => m.foodId === f.id && m.groupId === f.primaryGroupId), `${f.slug}: primary group must also be a member`);
    expect(!f.slug.includes("-vs-"), `${f.slug}: slug contains "-vs-"`);
  }

  const nutrientRows = await db.select().from(schema.nutrients);
  const unitById = new Map(nutrientRows.map((n) => [n.id, n.unit]));
  const refs = await db.select().from(schema.nutrientReferences);
  for (const r of refs) expect(r.unit === unitById.get(r.nutrientId), `reference ${r.id}: unit differs from the nutrient's unit`);

  const datasets = await db.select().from(schema.foodDatasets);
  const valueRows = await db.select().from(schema.foodDatasetValues);
  const countByDataset = new Map<number, number>();
  for (const v of valueRows) countByDataset.set(v.datasetId, (countByDataset.get(v.datasetId) ?? 0) + 1);
  for (const d of datasets.filter((x) => x.reviewStatus === "published")) {
    expect((countByDataset.get(d.id) ?? 0) > 0, `published dataset ${d.id} has no values`);
  }

  const placeholderRows = await db.select().from(schema.sources).where(eq(schema.sources.sourceType, "internal_placeholder"));
  expect(placeholderRows.length >= 1, "placeholder source missing");

  return { checks, failures };
}