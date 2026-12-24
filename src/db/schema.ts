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

// ---------------------------------------------------------------------------
// 7. Groups for items and activities (families and tags)
// ---------------------------------------------------------------------------
//
// Same idea as food_groups, but one table serves both items and activities
// (the `domain` column). A goal can target a whole group ("stop: Synthetic-fiber
// clothing") instead of single entries. Group names are written to read well
// after Start / Stop / More / Less. Parent and domain consistency is checked
// by db:verify, not by the database.

export const groups = pgTable(
  "groups",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    domain: text("domain").notNull(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    parentId: integer("parent_id").references((): AnyPgColumn => groups.id),
    /** family = Natural-fiber clothing; tag = Traditional, Low-tech */
    kind: text("kind").notNull(),
    /** Groups used for breadcrumbs and "More from [group]". */
    isBrowse: boolean("is_browse").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    check("groups_domain_chk", sql`${t.domain} in ('item','activity')`),
    check("groups_kind_chk", sql`${t.kind} in ('family','tag')`),
    check("groups_slug_chk", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    uniqueIndex("groups_domain_slug_uq").on(t.domain, t.slug),
  ],
);

// ---------------------------------------------------------------------------
// 8. Items (everyday objects, materials and gear)
// ---------------------------------------------------------------------------
//
// Images follow the foods convention: files in public/items/<slug>/
// (main.*, plus an optional cutout.png used by the social post maker).

export const items = pgTable(
  "items",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    overview: text("overview").notNull(),
    overviewMore: text("overview_more"),
    safetyNote: text("safety_note"),
    /** Material or construction, e.g. "Seasoned cast iron". */
    materialNote: text("material_note"),
    /** Editorial label, same meaning as foods.role. */
    role: text("role"),
    /** Must be a browse group in the 'item' domain and a member of item_group_members (db:verify). */
    primaryGroupId: integer("primary_group_id")
      .notNull()
      .references(() => groups.id),
    status: text("status").notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("items_status_chk", sql`${t.status} in ('draft','published','archived')`),
    check("items_role_chk", sql`${t.role} is null or ${t.role} in ('hero','villain','contested','baseline')`),
    check("items_slug_chk", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and ${t.slug} not like '%-vs-%'`),
    index("items_primary_group_idx").on(t.primaryGroupId),
  ],
);

export const itemGroupMembers = pgTable(
  "item_group_members",
  {
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    groupId: integer("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    note: text("note"),
  },
  (t) => [primaryKey({ columns: [t.itemId, t.groupId] }), index("item_group_members_group_idx").on(t.groupId)],
);

/** similar | variant | alternative. "alternative" (ditch X, use Y) later powers /swaps. */
export const itemRelations = pgTable(
  "item_relations",
  {
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    relatedItemId: integer("related_item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("similar"),
    rank: integer("rank").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.relatedItemId] }),
    check("item_relations_kind_chk", sql`${t.kind} in ('similar','variant','alternative')`),
    check("item_relations_self_chk", sql`${t.itemId} <> ${t.relatedItemId}`),
  ],
);

// ---------------------------------------------------------------------------
// 9. Activities (practices, habits and routines)
// ---------------------------------------------------------------------------

/** Sources behind an item page (same shared `sources` table as foods and goals). */
export const itemSources = pgTable(
  "item_sources",
  {
    itemId: integer("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    /** What this source says about the item, in our own words. */
    note: text("note"),
    /** Table, page or section inside the source. */
    locator: text("locator"),
  },
  (t) => [primaryKey({ columns: [t.itemId, t.sourceId] }), index("item_sources_source_idx").on(t.sourceId)],
);
//
// Images: public/activities/<slug>/ (main.*, optional cutout.png).

export const activities = pgTable(
  "activities",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    overview: text("overview").notNull(),
    overviewMore: text("overview_more"),
    /** Cautions and who should check with a professional first. */
    safetyNote: text("safety_note"),
    /** Plain how-to-begin text. Describe the practice; no health claims here. */
    howToStart: text("how_to_start"),
    role: text("role"),
    /** Must be a browse group in the 'activity' domain and a member of activity_group_members (db:verify). */
    primaryGroupId: integer("primary_group_id")
      .notNull()
      .references(() => groups.id),
    /** Sensitive entries (adult content, substances) start on hold and use clinical wording. */
    status: text("status").notNull().default("draft"),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("activities_status_chk", sql`${t.status} in ('draft','published','hold','archived')`),
    check("activities_role_chk", sql`${t.role} is null or ${t.role} in ('hero','villain','contested','baseline')`),
    check("activities_slug_chk", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and ${t.slug} not like '%-vs-%'`),
    index("activities_primary_group_idx").on(t.primaryGroupId),
  ],
);

export const activityGroupMembers = pgTable(
  "activity_group_members",
  {
    activityId: integer("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    groupId: integer("group_id")
      .notNull()
      .references(() => groups.id, { onDelete: "cascade" }),
    note: text("note"),
  },
  (t) => [
    primaryKey({ columns: [t.activityId, t.groupId] }),
    index("activity_group_members_group_idx").on(t.groupId),
  ],
);

export const activityRelations = pgTable(
  "activity_relations",
  {
    activityId: integer("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    relatedActivityId: integer("related_activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("similar"),
    rank: integer("rank").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.activityId, t.relatedActivityId] }),
    check("activity_relations_kind_chk", sql`${t.kind} in ('similar','variant','alternative')`),
    check("activity_relations_self_chk", sql`${t.activityId} <> ${t.relatedActivityId}`),
  ],
);

/** Sources behind an activity page. */
export const activitySources = pgTable(
  "activity_sources",
  {
    activityId: integer("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    note: text("note"),
    locator: text("locator"),
  },
  (t) => [
    primaryKey({ columns: [t.activityId, t.sourceId] }),
    index("activity_sources_source_idx").on(t.sourceId),
  ],
);

// ---------------------------------------------------------------------------
// 10. Goals (e.g. Looksmaxxing) and their entries
// ---------------------------------------------------------------------------
//
// A goal page is built from goal_entries: each entry points at ONE target
// (a food, item, activity, food group or item/activity group), says what to
// do about it (action), why (summary), how strong the evidence is, and which
// sources back it (goal_entry_sources -> the shared `sources` table).
// A specific entry beats a group-level entry (precedence is applied in code).
// "Published entries need at least one source" is enforced by db:verify.

export const goals = pgTable(
  "goals",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    overview: text("overview").notNull(),
    overviewMore: text("overview_more"),
    /** Shown on the page: pregnancy, medical conditions, medication. */
    caution: text("caution"),
    /** Main display image, also used by the social post maker. */
    heroImagePath: text("hero_image_path"),
    heroImageAlt: text("hero_image_alt"),
    heroImageCredit: text("hero_image_credit"),
    /** Sensitive goals get a stronger disclaimer and stay on hold until every claim is sourced. */
    isSensitive: boolean("is_sensitive").notNull().default(false),
    status: text("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("goals_status_chk", sql`${t.status} in ('draft','published','hold','archived')`),
    check("goals_slug_chk", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

export const goalEntries = pgTable(
  "goal_entries",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    goalId: integer("goal_id")
      .notNull()
      .references(() => goals.id, { onDelete: "cascade" }),

    // Exactly one target (enforced by goal_entries_one_target_chk).
    foodId: integer("food_id").references(() => foods.id, { onDelete: "cascade" }),
    itemId: integer("item_id").references(() => items.id, { onDelete: "cascade" }),
    activityId: integer("activity_id").references(() => activities.id, { onDelete: "cascade" }),
    foodGroupId: integer("food_group_id").references(() => foodGroups.id, { onDelete: "cascade" }),
    /** An item or activity group; its `domain` says which. */
    groupId: integer("group_id").references(() => groups.id, { onDelete: "cascade" }),

    /**
     * What to do. start/increase/keep help the goal (tick); reduce/stop hinder it (cross).
     * The helps/hinders flag is derived from this, never stored twice.
     */
    action: text("action").notNull(),
    /** Optional wording for the post maker and page, e.g. "Don't smoke". */
    labelOverride: text("label_override"),
    /** One plain sentence: the claim. Feeds captions and threads. */
    summary: text("summary").notNull(),
    evidenceLevel: text("evidence_level").notNull(),
    impact: text("impact").notNull().default("medium"),
        /** Very short claim shown on cards and in games (about 6 words, e.g. "Slows visible skin aging"). */
    tag: text("tag"),
    /** Natural-sounding yes/no question for the goal game; falls back to a template when empty. */
    question: text("question"),
    /** Entries can be hidden from the goal game without being unpublished. */
    askInGame: boolean("ask_in_game").notNull().default(true),

    // Frequency, usually taken from the sources. All three set, or none.
    frequencyAmount: num("frequency_amount", 8, 2),
    frequencyUnit: text("frequency_unit"),
    frequencyPeriod: text("frequency_period"),
    frequencyNote: text("frequency_note"),

    /** Entry-specific caution, e.g. pregnancy. */
    caution: text("caution"),
    status: text("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      "goal_entries_one_target_chk",
      sql`num_nonnulls(${t.foodId}, ${t.itemId}, ${t.activityId}, ${t.foodGroupId}, ${t.groupId}) = 1`,
    ),
    check("goal_entries_action_chk", sql`${t.action} in ('start','increase','keep','reduce','stop')`),
    check(
      "goal_entries_evidence_chk",
      sql`${t.evidenceLevel} in ('strong','moderate','limited','traditional','debated')`,
    ),
    check("goal_entries_impact_chk", sql`${t.impact} in ('high','medium','low')`),
    check("goal_entries_tag_chk", sql`${t.tag} is null or char_length(${t.tag}) <= 60`),
    check("goal_entries_status_chk", sql`${t.status} in ('draft','published','hold')`),
    check(
      "goal_entries_freq_chk",
      sql`(${t.frequencyAmount} is null and ${t.frequencyUnit} is null and ${t.frequencyPeriod} is null)
        or (${t.frequencyAmount} is not null and ${t.frequencyUnit} is not null and ${t.frequencyPeriod} is not null)`,
    ),
    check("goal_entries_freq_amount_chk", sql`${t.frequencyAmount} is null or ${t.frequencyAmount} > 0`),
    check(
      "goal_entries_freq_unit_chk",
      sql`${t.frequencyUnit} is null or ${t.frequencyUnit} in ('times','minutes','hours','servings','days')`,
    ),
    check(
      "goal_entries_freq_period_chk",
      sql`${t.frequencyPeriod} is null or ${t.frequencyPeriod} in ('day','week','month')`,
    ),
    // One entry per goal and target.
    uniqueIndex("goal_entries_food_uq").on(t.goalId, t.foodId).where(sql`${t.foodId} is not null`),
    uniqueIndex("goal_entries_item_uq").on(t.goalId, t.itemId).where(sql`${t.itemId} is not null`),
    uniqueIndex("goal_entries_activity_uq").on(t.goalId, t.activityId).where(sql`${t.activityId} is not null`),
    uniqueIndex("goal_entries_food_group_uq")
      .on(t.goalId, t.foodGroupId)
      .where(sql`${t.foodGroupId} is not null`),
    uniqueIndex("goal_entries_group_uq").on(t.goalId, t.groupId).where(sql`${t.groupId} is not null`),
    index("goal_entries_goal_idx").on(t.goalId, t.status),
  ],
);

/** Sources behind each claim. Many per entry; one source can back many entries. */
export const goalEntrySources = pgTable(
  "goal_entry_sources",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => goalEntries.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    /** supports | contradicts | context. Contradicting sources justify evidence level "debated". */
    stance: text("stance").notNull().default("supports"),
    /** What this source says about this claim (dose, frequency, finding), in our own words. */
    note: text("note"),
    /** Table, page or section inside the source. */
    locator: text("locator"),
  },
  (t) => [
    primaryKey({ columns: [t.entryId, t.sourceId] }),
    check("goal_entry_sources_stance_chk", sql`${t.stance} in ('supports','contradicts','context')`),
    index("goal_entry_sources_source_idx").on(t.sourceId),
  ],
);




// ---------------------------------------------------------------------------
// 11. Diets (eating patterns) and their entries
// ---------------------------------------------------------------------------
//
// A diet page is built from diet_entries: each entry points at ONE target (a food,
// food group, item, activity or item/activity group) with a LEVEL (how central it is
// to the diet) and optional preparation tags (raw, soaked, ...). The sources on an
// entry say what the diet ITSELF prescribes ("defines"); they are not health claims.
// Whether research or followers support a diet is told separately, in diet_findings,
// which always carry a basis (trials, observational, follower survey, traditional
// record, expert opinion) so every diet gets the same two blocks.

export const diets = pgTable(
  "diets",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    overview: text("overview").notNull(),
    overviewMore: text("overview_more"),
    /** Who or what the diet comes from (a person, a foundation, a region), in plain words. */
    origin: text("origin"),
    /** Traditional-food fit: how closely the diet matches traditional whole-food eating. */
    fit: text("fit").notNull(),
    /** One sentence saying why it got that label. */
    fitNote: text("fit_note"),
    /** Who should talk to a professional first. Required on published diets (db:verify). */
    caution: text("caution"),
    status: text("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check("diets_fit_chk", sql`${t.fit} in ('high','partial','low','baseline')`),
    check("diets_status_chk", sql`${t.status} in ('draft','published','hold','archived')`),
    check("diets_slug_chk", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

export const dietEntries = pgTable(
  "diet_entries",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    dietId: integer("diet_id")
      .notNull()
      .references(() => diets.id, { onDelete: "cascade" }),

    // Exactly one target (enforced by diet_entries_one_target_chk).
    foodId: integer("food_id").references(() => foods.id, { onDelete: "cascade" }),
    foodGroupId: integer("food_group_id").references(() => foodGroups.id, { onDelete: "cascade" }),
    itemId: integer("item_id").references(() => items.id, { onDelete: "cascade" }),
    activityId: integer("activity_id").references(() => activities.id, { onDelete: "cascade" }),
    /** An item or activity group; its `domain` says which. */
    groupId: integer("group_id").references(() => groups.id, { onDelete: "cascade" }),

    /**
     * How central this is to the diet. staple, regular and occasional go under
     * "Foods to eat"; limited and excluded go under "Foods to avoid". Labels in the UI:
     * Staple, Regular, Occasional, Limit, Avoid.
     */
    level: text("level").notNull(),
    /** Preparation tags: raw, soaked, sprouted, fermented, cooked, grass-fed, pastured, organic. */
    prep: text("prep").array().notNull().default(sql`'{}'::text[]`),
    /** One plain sentence of detail, e.g. "Only from pasture-raised animals". */
    note: text("note"),
    status: text("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check(
      "diet_entries_one_target_chk",
      sql`num_nonnulls(${t.foodId}, ${t.foodGroupId}, ${t.itemId}, ${t.activityId}, ${t.groupId}) = 1`,
    ),
    check("diet_entries_level_chk", sql`${t.level} in ('staple','regular','occasional','limited','excluded')`),
    check(
      "diet_entries_prep_chk",
      sql`${t.prep} <@ ARRAY['raw','soaked','sprouted','fermented','cooked','grass-fed','pastured','organic']::text[]`,
    ),
    check("diet_entries_status_chk", sql`${t.status} in ('draft','published')`),
    uniqueIndex("diet_entries_food_uq").on(t.dietId, t.foodId).where(sql`${t.foodId} is not null`),
    uniqueIndex("diet_entries_food_group_uq").on(t.dietId, t.foodGroupId).where(sql`${t.foodGroupId} is not null`),
    uniqueIndex("diet_entries_item_uq").on(t.dietId, t.itemId).where(sql`${t.itemId} is not null`),
    uniqueIndex("diet_entries_activity_uq").on(t.dietId, t.activityId).where(sql`${t.activityId} is not null`),
    uniqueIndex("diet_entries_group_uq").on(t.dietId, t.groupId).where(sql`${t.groupId} is not null`),
    index("diet_entries_diet_idx").on(t.dietId, t.status),
  ],
);

/** Where an entry's rule comes from: the diet's own guidelines. */
export const dietEntrySources = pgTable(
  "diet_entry_sources",
  {
    entryId: integer("entry_id")
      .notNull()
      .references(() => dietEntries.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    /** defines = the diet's own guideline says this; context = background. */
    role: text("role").notNull().default("defines"),
    note: text("note"),
    locator: text("locator"),
  },
  (t) => [
    primaryKey({ columns: [t.entryId, t.sourceId] }),
    check("diet_entry_sources_role_chk", sql`${t.role} in ('defines','context')`),
    index("diet_entry_sources_source_idx").on(t.sourceId),
  ],
);

/** The diet's own definition documents (foundation site, book, guideline). */
export const dietSources = pgTable(
  "diet_sources",
  {
    dietId: integer("diet_id")
      .notNull()
      .references(() => diets.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    role: text("role").notNull().default("defines"),
    note: text("note"),
  },
  (t) => [
    primaryKey({ columns: [t.dietId, t.sourceId] }),
    check("diet_sources_role_chk", sql`${t.role} in ('defines','context')`),
  ],
);

/**
 * What is known and reported about a diet, shown in two equal blocks:
 * "What research shows" (trials, observational, expert opinion) and
 * "What followers and traditions report" (follower survey, traditional record).
 * `unknown` findings let a diet say "little controlled research yet" as a plain fact.
 */
export const dietFindings = pgTable(
  "diet_findings",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    dietId: integer("diet_id")
      .notNull()
      .references(() => diets.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    basis: text("basis").notNull(),
    text: text("text").notNull(),
    status: text("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    check("diet_findings_kind_chk", sql`${t.kind} in ('benefit','risk','unknown', 'context)`),
    check(
      "diet_findings_basis_chk",
      sql`${t.basis} in ('trials','observational','expert-opinion','follower-survey','traditional-record')`,
    ),
    check("diet_findings_status_chk", sql`${t.status} in ('draft','published')`),
    index("diet_findings_diet_idx").on(t.dietId, t.status),
  ],
);

export const dietFindingSources = pgTable(
  "diet_finding_sources",
  {
    findingId: integer("finding_id")
      .notNull()
      .references(() => dietFindings.id, { onDelete: "cascade" }),
    sourceId: integer("source_id")
      .notNull()
      .references(() => sources.id),
    note: text("note"),
    locator: text("locator"),
  },
  (t) => [primaryKey({ columns: [t.findingId, t.sourceId] }), index("diet_finding_sources_source_idx").on(t.sourceId)],
);

export const dietRelations = pgTable(
  "diet_relations",
  {
    dietId: integer("diet_id")
      .notNull()
      .references(() => diets.id, { onDelete: "cascade" }),
    relatedDietId: integer("related_diet_id")
      .notNull()
      .references(() => diets.id, { onDelete: "cascade" }),
    kind: text("kind").notNull().default("similar"),
    /** How they differ, in one sentence (shown as "Paleo vs Primal: ..."). */
    note: text("note"),
    rank: integer("rank").notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.dietId, t.relatedDietId] }),
    check("diet_relations_kind_chk", sql`${t.kind} in ('similar','contrast','variant')`),
    check("diet_relations_self_chk", sql`${t.dietId} <> ${t.relatedDietId}`),
  ],
);