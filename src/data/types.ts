/**
 * Shared types for the food + comparison system.
 *
 * Shapes are deliberately "DB-shaped" (numeric ids, foreign-key style ids)
 * so the UI does not care whether data comes from the database or from the
 * static seed module.
 */

/** How a nutrient/compound is judged. Drives colour everywhere (pills, bars). */
export type Classification = "desirable" | "undesirable" | "neutral";

export type SectionId =
  | "macronutrients"
  | "vitamins"
  | "minerals"
  | "fatty-acids"
  | "other-compounds"
  | "antinutrients";

/** Interpretation label shown as a pill. Only shown when supplied. */
export type InterpretationLevel = "high" | "moderate" | "low" | "trace" | "none";

/** Icon keys are mapped to Tabler icons in the UI layer (data stays React-free). */
export type NutrientIconKey =
  | "bone"
  | "meat"
  | "flame"
  | "droplet"
  | "leaf"
  | "bolt"
  | "heart"
  | "sun"
  | "fish"
  | "atom"
  | "brain"
  | "shield"
  | "flask"
  | "salt"
  | "scale";

export interface NutrientReference {
  /** Reference amount per day, in the SAME unit as the nutrient. */
  amount: number;
  /** Short label shown next to the percentage, e.g. "DV". */
  label: string;
}

export interface NutrientUpperLimit {
  amount: number;
  /** Plain-language note. An upper limit is NOT a recommended intake. */
  note: string;
}

export interface NutrientDef {
  id: string;
  name: string;
  section: SectionId;
  unit: string;
  classification: Classification;
  iconKey: NutrientIconKey;
  reference?: NutrientReference;
  upperLimit?: NutrientUpperLimit;
}

export type ObservationBasis = "per_100g" | "per_100ml" | "per_100g_dry_matter";
export type ValueStatus = "measured" | "estimated" | "below_detection" | "qualitative_only";
export type MatchQuality = "exact" | "approximate" | "broader";
export type FoodRole = "hero" | "villain" | "contested" | "baseline";

// ---------------------------------------------------------------------------
// Datasets: one source's set of values for one food
// ---------------------------------------------------------------------------

export interface DatasetValue {
  /** Nutrient slug (e.g. "vitamin-a"). */
  nutrientId: string;
  valueStatus: ValueStatus;
  /** Amount in the nutrient's canonical unit. `null` = no amount (NEVER treated as zero). */
  amount: number | null;
  /** Explicit interpretation. Overrides the rule-based one. */
  level?: InterpretationLevel;
  min?: number;
  max?: number;
  sd?: number;
  sampleSize?: number;
  note?: string;
}

export interface FoodDataset {
  id: number;
  sourceSlug: string;
  sourceTitle: string;
  sourceAuthor?: string;
  sourceYear?: number;
  sourceUrl?: string;
  sourceNotes?: string;
  sourceType: string;
  /** 1 reference database, 2 primary study, 3 review/report/book, 4 producer/website, 9 placeholder. */
  sourceTier: number;
  /** What the source itself called the food. */
  sourceFoodLabel?: string;
  matchQuality: MatchQuality;
  basis: ObservationBasis;
  sampleNote?: string;
  locator?: string;
  isPinned: boolean;
  values: DatasetValue[];
}

/** One alternative value for a nutrient, from a dataset that was not chosen. */
export interface ValueAlternative {
  sourceSlug: string;
  sourceTitle: string;
  valueStatus: ValueStatus;
  amount: number | null;
  level?: InterpretationLevel;
}

/** The value chosen for one nutrient (what a page shows), with its provenance. */
export interface FoodNutrientValue {
  nutrientId: string;
  amount: number | null;
  level?: InterpretationLevel;
  basis?: ObservationBasis;
  valueStatus?: ValueStatus;
  sourceSlug?: string;
  sourceTitle?: string;
  sourceTier?: number;
  sourceType?: string;
  matchQuality?: MatchQuality;
  /** How many datasets report this nutrient (within the chosen scope). */
  observationCount?: number;
  /** Measured values from different datasets differ by more than 25 %. */
  hasConflict?: boolean;
  /** True when the value comes from the food's main (best-ranked) dataset. */
  fromPrimary?: boolean;
  alternatives?: ValueAlternative[];
}

export interface FoodCategory {
  id: number;
  slug: string;
  name: string;
}

export type DataStatus = "illustrative" | "verified";

/** Legacy seed shape: a single source note per food. Used only by the static seed module. */
export interface FoodSources {
  dataStatus: DataStatus;
  basis: string;
  methodology: string;
  references: { label: string; url?: string }[];
}

export interface Food {
  id: number;
  /** Canonical slug: lowercase a-z, 0-9, hyphens. Must never contain "-vs-". */
  slug: string;
  name: string;
  tagline?: string;
  role?: FoodRole;
  categoryId: number;
  overview: string;
  overviewMore?: string;
  safetyNote?: string;
  /** Up to three nutrient slugs shown in the hero. */
  highlightNutrientIds: string[];
  /** Every published dataset for this food (one per source). */
  datasets: FoodDataset[];
  relatedFoodIds: number[];
}

/** Shape of the static prototype data (src/data/foods.ts). Seed input only. */
export type SeedFood = Omit<Food, "datasets" | "role"> & {
  nutrients: { nutrientId: string; amount: number | null; level?: InterpretationLevel }[];
  sources: FoodSources;
};

/** A chosen value joined with its definition, ready for the UI. */
export interface ResolvedNutrient {
  def: NutrientDef;
  amount: number | null;
  level?: InterpretationLevel;
  /** Percent of the reference value. Undefined when not computable. */
  percentOfReference?: number;
  referenceLabel?: string;
  basis?: ObservationBasis;
  valueStatus?: ValueStatus;
  matchQuality?: MatchQuality;
  sourceSlug?: string;
  sourceTitle?: string;
  sourceType?: string;
  observationCount?: number;
  hasConflict?: boolean;
  fromPrimary?: boolean;
  alternatives?: ValueAlternative[];
}

export interface ResolvedSection {
  id: SectionId;
  title: string;
  rows: ResolvedNutrient[];
}