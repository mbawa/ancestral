import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

/**
 * Ancestral database schema.
 *
 * Conventions: snake_case columns, text + CHECK constraints instead of Postgres
 * enums (easier to evolve), timestamptz for times, identity integer ids.
 */

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

/** Numeric columns are read as JS numbers. */
const num = (name: string, precision = 14, scale = 5) =>
  numeric(name, { precision, scale, mode: "number" });

// ---------------------------------------------------------------------------
// Existing
// ---------------------------------------------------------------------------

export const tools = pgTable("tools", {
  id: serial("id").primaryKey(),
});

// ---------------------------------------------------------------------------
// 1. Sources
// ---------------------------------------------------------------------------

export const sources = pgTable(
  "sources",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    authorOrOrg: text("author_or_org"),
    year: integer("year"),
    url: text("url"),
    licenseNote: text("license_note"),
    notes: text("notes"),
    sourceType: text("source_type").notNull(),
    /** 1 lab-analysed reference database, 2 primary peer-reviewed study,
     *  3 review/report/book, 4 producer or website, 9 placeholder. Lower = stronger. */
    evidenceTier: smallint("evidence_tier").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    check(
      "sources_type_chk",
      sql`${t.sourceType} in ('database','peer_reviewed','review','report','book','website','producer_data','internal_placeholder')`,
    ),
    check("sources_tier_chk", sql`${t.evidenceTier} in (1,2,3,4,9)`),
  ],
);

// ---------------------------------------------------------------------------
// 2. Nutrients
// ---------------------------------------------------------------------------

export const nutrients = pgTable(
  "nutrients",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    summary: text("summary"),
    section: text("section").notNull(),
    /** Canonical unit. All dataset amounts are normalised to it. */
    unit: text("unit").notNull(),
    /** Drives bar and pill colour: desirable = green, undesirable = red, neutral = grey. */
    classification: text("classification").notNull(),
    /** Roll-up only (e.g. K2 forms). Values compare only within the SAME nutrient row. */
    parentNutrientId: integer("parent_nutrient_id").references((): AnyPgColumn => nutrients.id),
    formNote: text("form_note"),
    isQuantifiable: boolean("is_quantifiable").notNull().default(true),
    commonlyFortified: boolean("commonly_fortified").notNull().default(false),
    iconKey: text("icon_key").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    check(
      "nutrients_section_chk",
      sql`${t.section} in ('macronutrients','vitamins','minerals','fatty-acids','other-compounds','antinutrients')`,
    ),
    check("nutrients_class_chk", sql`${t.classification} in ('desirable','undesirable','neutral')`),
  ],
);

export const nutrientReferences = pgTable(
  "nutrient_references",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    nutrientId: integer("nutrient_id")
      .notNull()
      .references(() => nutrients.id, { onDelete: "cascade" }),
    authority: text("authority").notNull(),
    refType: text("ref_type").notNull(),
    amount: num("amount").notNull(),
    /** Must equal the nutrient's canonical unit (checked by db:verify). */
    unit: text("unit").notNull(),
    population: text("population").notNull(),
    version: text("version").notNull(),
    note: text("note"),
    sourceId: integer("source_id").references(() => sources.id),
    isDefaultPercent: boolean("is_default_percent").notNull().default(false),
  },
  (t) => [
    check("nutrient_refs_type_chk", sql`${t.refType} in ('dv','rda','ai','ul')`),
    uniqueIndex("nutrient_refs_uq").on(t.nutrientId, t.authority, t.refType, t.population, t.version),
    uniqueIndex("nutrient_refs_default_uq").on(t.nutrientId).where(sql`${t.isDefaultPercent}`),
  ],
);

// ---------------------------------------------------------------------------
// 3. Food groups (taxonomy)
// ---------------------------------------------------------------------------

export const foodGroups = pgTable(
  "food_groups",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    parentId: integer("parent_id").references((): AnyPgColumn => foodGroups.id),
    /** family = Dairy, Milk; tag = Fermented, Raw */
    kind: text("kind").notNull(),
    /** Groups used for breadcrumbs and "More from [group]". */
    isBrowse: boolean("is_browse").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [check("food_groups_kind_chk", sql`${t.kind} in ('family','tag')`)],
);

// ---------------------------------------------------------------------------
// 4. Foods (one row per as-eaten form)
// ---------------------------------------------------------------------------

export const foods = pgTable(
  "foods",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    overview: text("overview").notNull(),
    overviewMore: text("overview_more"),
    safetyNote: text("safety_note"),
    asEatenNote: text("as_eaten_note"),
    /** How natural-living communities generally regard the food (editorial label). */
    role: text("role"),
    isFortified: boolean("is_fortified").notNull().default(false),
    /** Must be a browse group AND a member of food_group_members (checked by db:verify). */
    primaryGroupId: integer("primary_group_id")
      .notNull()
      .references(() => foodGroups.id),
    status: text("status").notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("foods_status_chk", sql`${t.status} in ('draft','published','archived')`),
    check("foods_role_chk", sql`${t.role} is null or ${t.role} in ('hero','villain','contested','baseline')`),
    check("foods_slug_chk", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and ${t.slug} not like '%-vs-%'`),
    index("foods_primary_group_idx").on(t.primaryGroupId),
  ],
);

export const foodGroupMembers = pgTable(
  "food_group_members",
  {
    foodId: integer("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    groupId: integer("group_id")
      .notNull()
      .references(() => foodGroups.id, { onDelete: "cascade" }),
    note: text("note"),
  },
  (t) => [primaryKey({ columns: [t.foodId, t.groupId] }), index("food_group_members_group_idx").on(t.groupId)],
);

export const foodSlugHistory = pgTable("food_slug_history", {
  oldSlug: text("old_slug").primaryKey(),
  foodId: integer("food_id")
    .notNull()
    .references(() => foods.id, { onDelete: "cascade" }),
  changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// 5. Page-support tables
// ---------------------------------------------------------------------------

export const foodRelations = pgTable(
  "food_relations",
  {
    foodId: integer("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    relatedFoodId: integer("related_food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("similar"),
    rank: integer("rank").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.foodId, t.relatedFoodId] }),
    check("food_relations_kind_chk", sql`${t.kind} in ('similar','variant','alternative')`),
    check("food_relations_self_chk", sql`${t.foodId} <> ${t.relatedFoodId}`),
  ],
);

export const foodHighlights = pgTable(
  "food_highlights",
  {
    foodId: integer("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    nutrientId: integer("nutrient_id")
      .notNull()
      .references(() => nutrients.id),
    rank: smallint("rank").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.foodId, t.rank] }),
    uniqueIndex("food_highlights_nutrient_uq").on(t.foodId, t.nutrientId),
    check("food_highlights_rank_chk", sql`${t.rank} between 1 and 3`),
  ],
);

export const foodImages = pgTable(
  "food_images",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    foodId: integer("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    /** Public path, e.g. /foods/raw-milk/raw-milk.jpeg (files stay in /public). */
    path: text("path").notNull(),
    alt: text("alt").notNull(),
    credit: text("credit"),
    license: text("license"),
    sourceUrl: text("source_url"),
    sortOrder: integer("sort_order").notNull().default(0),
    isMain: boolean("is_main").notNull().default(false),
  },
  (t) => [
    uniqueIndex("food_images_path_uq").on(t.foodId, t.path),
    uniqueIndex("food_images_main_uq").on(t.foodId).where(sql`${t.isMain}`),
  ],
);

export const popularRivals = pgTable(
  "popular_rivals",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    foodAId: integer("food_a_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    foodBId: integer("food_b_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    rank: integer("rank").notNull().default(0),
    note: text("note"),
  },
  (t) => [
    check("popular_rivals_distinct_chk", sql`${t.foodAId} <> ${t.foodBId}`),
    // One row per unordered pair; the stored order is kept for display.
    uniqueIndex("popular_rivals_pair_uq").on(
      sql`least(${t.foodAId}, ${t.foodBId})`,
      sql`greatest(${t.foodAId}, ${t.foodBId})`,
    ),
  ],
);

// ---------------------------------------------------------------------------
// 6. Datasets: one source's set of nutrient values for one food
// ---------------------------------------------------------------------------
//
// A food can have several datasets (USDA, a journal paper, ...). Source details
// are stored once per dataset, not on every nutrient value. Which value a page
// shows for each nutrient is decided in code (src/lib/datasets.ts), so the same
// rules run on the server and in the browser (source dropdown).

export const foodDatasets = pgTable(
  "food_datasets",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    foodId: integer("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    /** What the source itself called this food (verbatim). */
    sourceFoodLabel: text("source_food_label"),
    /** exact | approximate | broader (the source describes a wider food class). */
    matchQuality: text("match_quality").notNull().default("exact"),
    basis: text("basis").notNull().default("per_100g"),
    /** Sample details: n, brand, season, breed, feed... */
    sampleNote: text("sample_note"),
    /** Table, page or figure inside the source. */
    locator: text("locator"),
    /** Manual override: this dataset wins over the automatic ranking. */
    isPinned: boolean("is_pinned").notNull().default(false),
    reviewStatus: text("review_status").notNull().default("draft"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("datasets_match_chk", sql`${t.matchQuality} in ('exact','approximate','broader')`),
    check("datasets_basis_chk", sql`${t.basis} in ('per_100g','per_100ml','per_100g_dry_matter')`),
    check("datasets_review_chk", sql`${t.reviewStatus} in ('draft','reviewed','published')`),
    uniqueIndex("datasets_unique_uq").on(t.foodId, t.sourceId, sql`coalesce(${t.locator}, '')`),
    uniqueIndex("datasets_pinned_uq")
      .on(t.foodId)
      .where(sql`${t.isPinned} and ${t.reviewStatus} = 'published'`),
    index("datasets_food_idx").on(t.foodId),
    index("datasets_source_idx").on(t.sourceId),
  ],
);

export const foodDatasetValues = pgTable(
  "food_dataset_values",
  {
    datasetId: integer("dataset_id")
      .notNull()
      .references(() => foodDatasets.id, { onDelete: "cascade" }),
    nutrientId: integer("nutrient_id")
      .notNull()
      .references(() => nutrients.id),
    /** measured | estimated | below_detection | qualitative_only. A missing row = "no data". */
    valueStatus: text("value_status").notNull(),
    /** Normalised to the nutrient's canonical unit. */
    amount: num("amount"),
    originalAmount: num("original_amount"),
    originalUnit: text("original_unit"),
    amountMin: num("amount_min"),
    amountMax: num("amount_max"),
    amountSd: num("amount_sd"),
    sampleSize: integer("sample_size"),
    detectionLimit: num("detection_limit"),
    /** Explicit editor/source label. Overrides rule-based interpretation. */
    qualitativeLevel: text("qualitative_level"),
    note: text("note"),
  },
  (t) => [
    primaryKey({ columns: [t.datasetId, t.nutrientId] }),
    check(
      "dvalues_status_chk",
      sql`${t.valueStatus} in ('measured','estimated','below_detection','qualitative_only')`,
    ),
    check(
      "dvalues_level_chk",
      sql`${t.qualitativeLevel} is null or ${t.qualitativeLevel} in ('high','moderate','low','trace','none')`,
    ),
    check("dvalues_amount_chk", sql`${t.amount} is null or ${t.amount} >= 0`),
    check(
      "dvalues_status_amount_chk",
      sql`(${t.valueStatus} in ('measured','estimated') and ${t.amount} is not null)
        or (${t.valueStatus} = 'below_detection' and ${t.amount} is null)
        or (${t.valueStatus} = 'qualitative_only' and ${t.amount} is null and ${t.qualitativeLevel} is not null)`,
    ),
    check(
      "dvalues_range_chk",
      sql`(${t.amountMin} is null or ${t.amount} is null or ${t.amountMin} <= ${t.amount})
        and (${t.amountMax} is null or ${t.amount} is null or ${t.amount} <= ${t.amountMax})`,
    ),
    check("dvalues_sample_chk", sql`${t.sampleSize} is null or ${t.sampleSize} > 0`),
    index("dvalues_nutrient_idx").on(t.nutrientId),
  ],
);