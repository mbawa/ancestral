import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  pgView,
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
 * enums (easier to evolve), timestamptz for times, identity integer ids
 * (bigint for observations).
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
    /** Canonical unit. All observation amounts are normalised to it. */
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
// 6. Observations (the core)
// ---------------------------------------------------------------------------

export const foodObservations = pgTable(
  "food_observations",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    foodId: integer("food_id")
      .notNull()
      .references(() => foods.id, { onDelete: "cascade" }),
    nutrientId: integer("nutrient_id")
      .notNull()
      .references(() => nutrients.id),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    /** measured | estimated | below_detection | qualitative_only. A missing row = "no data". */
    valueStatus: text("value_status").notNull(),
    /** Normalised to the nutrient's canonical unit. */
    amount: num("amount"),
    originalAmount: num("original_amount"),
    originalUnit: text("original_unit"),
    basis: text("basis").notNull().default("per_100g"),
    amountMin: num("amount_min"),
    amountMax: num("amount_max"),
    amountSd: num("amount_sd"),
    sampleSize: integer("sample_size"),
    detectionLimit: num("detection_limit"),
    /** Explicit editor/source label. Overrides rule-based interpretation. */
    qualitativeLevel: text("qualitative_level"),
    matchQuality: text("match_quality").notNull().default("exact"),
    sourceFoodLabel: text("source_food_label"),
    methodNote: text("method_note"),
    locator: text("locator"),
    contextNote: text("context_note"),
    reviewStatus: text("review_status").notNull().default("draft"),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    isPreferredOverride: boolean("is_preferred_override").notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      "obs_status_chk",
      sql`${t.valueStatus} in ('measured','estimated','below_detection','qualitative_only')`,
    ),
    check("obs_basis_chk", sql`${t.basis} in ('per_100g','per_100ml','per_100g_dry_matter')`),
    check("obs_match_chk", sql`${t.matchQuality} in ('exact','approximate')`),
    check("obs_review_chk", sql`${t.reviewStatus} in ('draft','reviewed','published')`),
    check(
      "obs_level_chk",
      sql`${t.qualitativeLevel} is null or ${t.qualitativeLevel} in ('high','moderate','low','trace','none')`,
    ),
    check("obs_amount_chk", sql`${t.amount} is null or ${t.amount} >= 0`),
    check(
      "obs_status_amount_chk",
      sql`(${t.valueStatus} in ('measured','estimated') and ${t.amount} is not null)
        or (${t.valueStatus} = 'below_detection' and ${t.amount} is null)
        or (${t.valueStatus} = 'qualitative_only' and ${t.amount} is null and ${t.qualitativeLevel} is not null)`,
    ),
    check(
      "obs_range_chk",
      sql`(${t.amountMin} is null or ${t.amount} is null or ${t.amountMin} <= ${t.amount})
        and (${t.amountMax} is null or ${t.amount} is null or ${t.amount} <= ${t.amountMax})`,
    ),
    check("obs_sample_chk", sql`${t.sampleSize} is null or ${t.sampleSize} > 0`),
    uniqueIndex("obs_unique_uq").on(t.foodId, t.nutrientId, t.sourceId, sql`coalesce(${t.locator}, '')`),
    uniqueIndex("obs_preferred_uq")
      .on(t.foodId, t.nutrientId)
      .where(sql`${t.isPreferredOverride} and ${t.reviewStatus} = 'published'`),
    index("obs_food_nutrient_idx").on(t.foodId, t.nutrientId),
    index("obs_nutrient_idx").on(t.nutrientId),
    index("obs_source_idx").on(t.sourceId),
  ],
);

// ---------------------------------------------------------------------------
// 7. Resolver view: one current observation per (food, nutrient)
// ---------------------------------------------------------------------------
//
// Picks among PUBLISHED observations by:
//   1 manual override, 2 source evidence tier (lower wins), 3 value status
//   (measured > estimated > qualitative_only > below_detection), 4 exact match
//   before approximate, 5 newer source year, 6 newest row.
// has_conflict: measured values for the pair differ by more than 25 % of the largest.

export const foodNutrientCurrent = pgView("food_nutrient_current", {
  observationId: bigint("observation_id", { mode: "number" }).notNull(),
  foodId: integer("food_id").notNull(),
  nutrientId: integer("nutrient_id").notNull(),
  sourceId: integer("source_id").notNull(),
  sourceSlug: text("source_slug").notNull(),
  sourceTier: smallint("source_tier").notNull(),
  sourceType: text("source_type").notNull(),
  valueStatus: text("value_status").notNull(),
  amount: num("amount"),
  basis: text("basis").notNull(),
  qualitativeLevel: text("qualitative_level"),
  amountMin: num("amount_min"),
  amountMax: num("amount_max"),
  matchQuality: text("match_quality").notNull(),
  observationCount: integer("observation_count").notNull(),
  hasConflict: boolean("has_conflict").notNull(),
}).as(sql`
  select
    r.observation_id, r.food_id, r.nutrient_id, r.source_id, r.source_slug, r.source_tier, r.source_type,
    r.value_status, r.amount, r.basis, r.qualitative_level, r.amount_min, r.amount_max, r.match_quality,
    r.observation_count::integer as observation_count,
    coalesce(r.max_measured > 0 and (r.max_measured - r.min_measured) / r.max_measured > 0.25, false) as has_conflict
  from (
    select
      o.id as observation_id, o.food_id, o.nutrient_id, o.source_id,
      s.slug as source_slug, s.evidence_tier as source_tier, s.source_type,
      o.value_status, o.amount, o.basis, o.qualitative_level, o.amount_min, o.amount_max, o.match_quality,
      row_number() over w as rn,
      count(*) over p as observation_count,
      max(o.amount) filter (where o.value_status = 'measured') over p as max_measured,
      min(o.amount) filter (where o.value_status = 'measured') over p as min_measured
    from food_observations o
    join sources s on s.id = o.source_id
    where o.review_status = 'published'
    window
      p as (partition by o.food_id, o.nutrient_id),
      w as (p order by
        o.is_preferred_override desc,
        s.evidence_tier asc,
        case o.value_status when 'measured' then 1 when 'estimated' then 2 when 'qualitative_only' then 3 else 4 end asc,
        case o.match_quality when 'exact' then 0 else 1 end asc,
        s.year desc nulls last,
        o.id desc)
  ) r
  where r.rn = 1
`);