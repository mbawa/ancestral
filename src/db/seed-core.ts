import fs from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import { FOODS, CATEGORIES } from "@/data/foods";
import { NUTRIENTS } from "@/data/nutrients";
import { POPULAR_RIVALS } from "@/data/comparisons";

/**
 * Bootstrap import of the static prototype data.
 *
 * - Entity rows (sources, nutrients, groups, foods, links) use ON CONFLICT DO
 *   NOTHING: running the seed again never overwrites edits made in the database.
 * - The placeholder observations are the exception: they are deleted and
 *   re-inserted every run, so real (non-placeholder) observations are never touched.
 * - No transaction (the Neon HTTP driver has none), but every step is
 *   idempotent, so a failed run can simply be re-run.
 */

const PLACEHOLDER_SLUG = "illustrative-seed";

interface GroupSeed {
  slug: string;
  name: string;
  parent: string | null;
  kind: "family" | "tag";
  browse?: boolean;
}

// Browse groups keep the names/slugs of the prototype categories, so
// breadcrumbs and "More from [category]" do not change.
const GROUPS: GroupSeed[] = [
  { slug: "animal-foods", name: "Animal foods", parent: null, kind: "family" },
  { slug: "dairy", name: "Dairy", parent: "animal-foods", kind: "family", browse: true },
  { slug: "milk", name: "Milk", parent: "dairy", kind: "family" },
  { slug: "fermented-dairy", name: "Fermented dairy", parent: "dairy", kind: "family" },
  { slug: "dairy-fats", name: "Dairy fats", parent: "dairy", kind: "family" },
  { slug: "seafood", name: "Seafood", parent: "animal-foods", kind: "family", browse: true },
  { slug: "oily-fish", name: "Oily fish", parent: "seafood", kind: "family" },
  { slug: "organ-meats", name: "Organ Meats", parent: "animal-foods", kind: "family", browse: true },
  { slug: "plant-foods", name: "Plant foods", parent: null, kind: "family" },
  { slug: "plant-milks", name: "Plant Milks", parent: "plant-foods", kind: "family", browse: true },
  { slug: "raw-unpasteurized", name: "Raw (unpasteurized)", parent: null, kind: "tag" },
  { slug: "fermented", name: "Fermented", parent: null, kind: "tag" },
];

// food slug -> [primary browse group, ...other groups]
const MEMBERSHIPS: Record<string, string[]> = {
  "raw-milk": ["dairy", "milk", "raw-unpasteurized"],
  "pasteurized-milk": ["dairy", "milk"],
  "raw-goat-milk": ["dairy", "milk", "raw-unpasteurized"],
  kefir: ["dairy", "fermented-dairy", "fermented"],
  "greek-yogurt": ["dairy", "fermented-dairy", "fermented"],
  butter: ["dairy", "dairy-fats"],
  ghee: ["dairy", "dairy-fats"],
  sardines: ["seafood", "oily-fish"],
  "beef-liver": ["organ-meats"],
  "almond-milk": ["plant-milks"],
  "soy-milk": ["plant-milks"],
};

const FORTIFIED_FOODS = new Set(["pasteurized-milk", "almond-milk"]);
const COMMONLY_FORTIFIED = new Set(["vitamin-a", "vitamin-d", "riboflavin", "vitamin-b12", "calcium", "iron", "zinc"]);
const IMAGE_EXT = /\.(jpe?g|png|webp|avif)$/i;

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

export interface SeedResult {
  nutrients: number;
  groups: number;
  foods: number;
  observations: number;
  rivals: number;
  images: number;
}

export async function seedDatabase(db: Db, opts: { publicDir?: string } = {}): Promise<SeedResult> {
  const publicDir = opts.publicDir ?? path.join(process.cwd(), "public");

  // ---- Placeholder source ----------------------------------------------------
  await db
    .insert(schema.sources)
    .values({
      slug: PLACEHOLDER_SLUG,
      title: "Illustrative placeholder values (prototype seed)",
      authorOrOrg: "Ancestral (internal)",
      sourceType: "internal_placeholder",
      evidenceTier: 9,
      notes: FOODS[0].sources.methodology,
    })
    .onConflictDoNothing();
  const [placeholder] = await db.select().from(schema.sources).where(eq(schema.sources.slug, PLACEHOLDER_SLUG));

  // ---- Nutrients and reference values ------------------------------------------
  await db
    .insert(schema.nutrients)
    .values(
      NUTRIENTS.map((n, i) => ({
        slug: n.id,
        name: n.name,
        section: n.section,
        unit: n.unit,
        classification: n.classification,
        iconKey: n.iconKey,
        isQuantifiable: n.unit !== "",
        commonlyFortified: COMMONLY_FORTIFIED.has(n.id),
        formNote: n.id === "vitamin-k2" ? "MK-4 menaquinone" : null,
        sortOrder: i,
      })),
    )
    .onConflictDoNothing();
  const nutrientRows = await db.select().from(schema.nutrients);
  const nutrientIdBySlug = new Map(nutrientRows.map((n) => [n.slug, n.id]));

  const refValues: (typeof schema.nutrientReferences.$inferInsert)[] = [];
  for (const n of NUTRIENTS) {
    const nutrientId = nutrientIdBySlug.get(n.id)!;
    if (n.reference) {
      refValues.push({
        nutrientId,
        authority: "FDA",
        refType: "dv",
        amount: n.reference.amount,
        unit: n.unit,
        population: "Adults and children 4+ years",
        version: "2016 labelling rules",
        isDefaultPercent: true,
      });
    }
    if (n.upperLimit) {
      refValues.push({
        nutrientId,
        authority: "IOM",
        refType: "ul",
        amount: n.upperLimit.amount,
        unit: n.unit,
        population: "Adults",
        version: "2001",
        note: n.upperLimit.note,
        isDefaultPercent: false,
      });
    }
  }
  if (refValues.length) await db.insert(schema.nutrientReferences).values(refValues).onConflictDoNothing();

  // ---- Food groups (parents first) ---------------------------------------------
  const groupIdBySlug = new Map<string, number>();
  for (let i = 0; i < GROUPS.length; i++) {
    const g = GROUPS[i];
    await db
      .insert(schema.foodGroups)
      .values({
        slug: g.slug,
        name: g.name,
        parentId: g.parent ? groupIdBySlug.get(g.parent)! : null,
        kind: g.kind,
        isBrowse: !!g.browse,
        sortOrder: i,
      })
      .onConflictDoNothing();
    const [row] = await db.select().from(schema.foodGroups).where(eq(schema.foodGroups.slug, g.slug));
    groupIdBySlug.set(g.slug, row.id);
  }

  // ---- Foods and memberships ----------------------------------------------------
  const staticSlugById = new Map(FOODS.map((f) => [f.id, f.slug]));
  const categorySlugById = new Map(CATEGORIES.map((c) => [c.id, c.slug]));
  const foodIdBySlug = new Map<string, number>();

  for (const f of FOODS) {
    const primary = groupIdBySlug.get(categorySlugById.get(f.categoryId)!)!;
    await db
      .insert(schema.foods)
      .values({
        slug: f.slug,
        name: f.name,
        tagline: f.tagline ?? null,
        overview: f.overview,
        overviewMore: f.overviewMore ?? null,
        safetyNote: f.safetyNote ?? null,
        isFortified: FORTIFIED_FOODS.has(f.slug),
        primaryGroupId: primary,
        status: "published",
      })
      .onConflictDoNothing();
    const [row] = await db.select().from(schema.foods).where(eq(schema.foods.slug, f.slug));
    foodIdBySlug.set(f.slug, row.id);

    const memberSlugs = MEMBERSHIPS[f.slug] ?? [categorySlugById.get(f.categoryId)!];
    await db
      .insert(schema.foodGroupMembers)
      .values(memberSlugs.map((g) => ({ foodId: row.id, groupId: groupIdBySlug.get(g)! })))
      .onConflictDoNothing();
  }

  // ---- Relations and highlights -------------------------------------------------
  const relations = FOODS.flatMap((f) =>
    f.relatedFoodIds.map((rid, rank) => ({
      foodId: foodIdBySlug.get(f.slug)!,
      relatedFoodId: foodIdBySlug.get(staticSlugById.get(rid)!)!,
      kind: "similar",
      rank,
    })),
  );
  if (relations.length) await db.insert(schema.foodRelations).values(relations).onConflictDoNothing();

  const highlights = FOODS.flatMap((f) =>
    f.highlightNutrientIds.map((nid, i) => ({
      foodId: foodIdBySlug.get(f.slug)!,
      nutrientId: nutrientIdBySlug.get(nid)!,
      rank: i + 1,
    })),
  );
  if (highlights.length) await db.insert(schema.foodHighlights).values(highlights).onConflictDoNothing();

  // ---- Observations (placeholder source): replaced on every run ----------------
  await db.delete(schema.foodObservations).where(eq(schema.foodObservations.sourceId, placeholder.id));
  const defById = new Map(NUTRIENTS.map((n) => [n.id, n]));
  const observations: (typeof schema.foodObservations.$inferInsert)[] = [];
  for (const f of FOODS) {
    for (const v of f.nutrients) {
      const def = defById.get(v.nutrientId)!;
      // No amount and no level = "no data": no row at all.
      if (v.amount === null && !v.level) continue;
      const qualitativeOnly = v.amount === null;
      observations.push({
        foodId: foodIdBySlug.get(f.slug)!,
        nutrientId: nutrientIdBySlug.get(v.nutrientId)!,
        sourceId: placeholder.id,
        valueStatus: qualitativeOnly ? "qualitative_only" : "estimated",
        amount: v.amount,
        originalAmount: v.amount,
        originalUnit: v.amount === null ? null : def.unit,
        basis: "per_100g",
        qualitativeLevel: v.level ?? null,
        matchQuality: "exact",
        reviewStatus: "published",
        reviewedAt: new Date(),
      });
    }
  }
  for (const part of chunks(observations, 200)) await db.insert(schema.foodObservations).values(part);

  // ---- Popular rivals -------------------------------------------------------------
  const rivals = POPULAR_RIVALS.map((r, rank) => ({
    foodAId: foodIdBySlug.get(staticSlugById.get(r.foodAId)!)!,
    foodBId: foodIdBySlug.get(staticSlugById.get(r.foodBId)!)!,
    rank,
  }));
  if (rivals.length) await db.insert(schema.popularRivals).values(rivals).onConflictDoNothing();

  // ---- Images: index files found in public/foods/<slug>/ ------------------------
  const images: (typeof schema.foodImages.$inferInsert)[] = [];
  for (const f of FOODS) {
    const dir = path.join(publicDir, "foods", f.slug);
    let files: string[] = [];
    try {
      files = fs.readdirSync(dir).filter((x) => IMAGE_EXT.test(x)).sort();
    } catch {
      continue;
    }
    const mainFile = files.find((x) => /^main\./i.test(x)) ?? files[0];
    files.forEach((file, i) =>
      images.push({
        foodId: foodIdBySlug.get(f.slug)!,
        path: `/foods/${f.slug}/${file}`,
        alt: f.name,
        sortOrder: i,
        isMain: file === mainFile,
      }),
    );
  }
  if (images.length) await db.insert(schema.foodImages).values(images).onConflictDoNothing();

  return {
    nutrients: NUTRIENTS.length,
    groups: GROUPS.length,
    foods: FOODS.length,
    observations: observations.length,
    rivals: rivals.length,
    images: images.length,
  };
}