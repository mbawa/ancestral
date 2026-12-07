/**
 * Shared types for the food + comparison system.
 *
 * Shapes are deliberately "DB-shaped" (numeric ids, foreign-key style ids,
 * one flat list of nutrient values per food) so the static data can later be
 * replaced by Drizzle queries without touching the UI components.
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

export interface FoodNutrientValue {
  /** Nutrient slug (e.g. "vitamin-a"). */
  nutrientId: string;
  /** Amount in the nutrient's canonical unit. `null` = no amount (NEVER treated as zero). */
  amount: number | null;
  /** Explicit interpretation. Overrides the rule-based one. */
  level?: InterpretationLevel;
  /** Provenance of the chosen observation (present when the data comes from the database). */
  basis?: ObservationBasis;
  valueStatus?: ValueStatus;
  sourceSlug?: string;
  sourceTier?: number;
  sourceType?: string;
  matchQuality?: "exact" | "approximate";
  observationCount?: number;
  hasConflict?: boolean;
}

export interface FoodCategory {
  id: number;
  slug: string;
  name: string;
}

export type DataStatus = "illustrative" | "verified";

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
  categoryId: number;
  overview: string;
  overviewMore?: string;
  safetyNote?: string;
  /** Up to three nutrient ids shown in the hero. */
  highlightNutrientIds: string[];
  nutrients: FoodNutrientValue[];
  relatedFoodIds: number[];
  sources: FoodSources;
}

/** A nutrient value joined with its definition, ready for the UI. */
export interface ResolvedNutrient {
  def: NutrientDef;
  amount: number | null;
  level?: InterpretationLevel;
  /** Percent of the reference value, rounded. Undefined when not computable. */
  percentOfReference?: number;
  referenceLabel?: string;
  /** Provenance passed through from the chosen observation. */
  basis?: ObservationBasis;
  valueStatus?: ValueStatus;
  sourceSlug?: string;
  sourceType?: string;
  observationCount?: number;
  hasConflict?: boolean;
}

export interface ResolvedSection {
  id: SectionId;
  title: string;
  rows: ResolvedNutrient[];
}