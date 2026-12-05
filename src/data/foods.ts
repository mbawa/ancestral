import type { Food, FoodCategory, FoodNutrientValue, InterpretationLevel } from "./types";

/**
 * STATIC FOOD DATA (prototype).
 *
 * !! ALL NUTRIENT VALUES BELOW ARE ILLUSTRATIVE !!
 * They are rounded, approximate figures entered to test the UI. They are NOT
 * verified nutrition facts. Every record carries `sources.dataStatus:
 * "illustrative"` and the UI says so. Replace with source-backed values
 * (e.g. national food-composition databases) before publishing.
 *
 * Amounts are per 100 g. A nutrient left out of a food's list, or set to
 * `null`, means "no data" — it is never treated as zero. A real zero is
 * written as 0.
 *
 * IMPORTANT: no slug may contain "-vs-" (comparison URLs split on it).
 */

export const CATEGORIES: FoodCategory[] = [
  { id: 1, slug: "dairy", name: "Dairy" },
  { id: 2, slug: "seafood", name: "Seafood" },
  { id: 3, slug: "organ-meats", name: "Organ Meats" },
  { id: 4, slug: "plant-milks", name: "Plant Milks" },
];

type ValueSpec = number | null | [number | null, InterpretationLevel];

/** Compact builder: { calcium: 113, lectins: [null, "none"] } -> value list. */
function v(spec: Record<string, ValueSpec>): FoodNutrientValue[] {
  return Object.entries(spec).map(([nutrientId, s]) =>
    Array.isArray(s) ? { nutrientId, amount: s[0], level: s[1] } : { nutrientId, amount: s },
  );
}

/** Antinutrient block shared by animal foods: negligible oxalates/phytates. */
const ANIMAL_ANTI: Record<string, ValueSpec> = {
  oxalates: 0,
  phytates: 0,
  lectins: [null, "none"],
};

const ILLUSTRATIVE = {
  dataStatus: "illustrative" as const,
  basis: "Per 100 g of the food as consumed.",
  methodology:
    "Illustrative placeholder values, rounded and approximate, entered to test the layout. They are not verified nutrition facts. Interpretation labels come from configurable placeholder rules, not clinical cut-offs. Before launch, each value should be replaced with a source-backed figure.",
  references: [] as { label: string; url?: string }[],
};

const RAW_SAFETY =
  "Raw (unpasteurised) milk can carry harmful bacteria. Pregnant women, infants, older adults and people with weakened immunity are at higher risk. Rules on raw milk sales differ by country.";

export const FOODS: Food[] = [
  {
    id: 1,
    slug: "raw-milk",
    name: "Raw Cow Milk",
    tagline: "Unpasteurized, non-homogenized whole milk from pasture-raised cows.",
    categoryId: 1,
    overview: "Whole cow milk that has not been heat-treated or homogenized.",
    overviewMore:
      "Its fat, vitamin A and vitamin K2 content varies with the cow's feed and the season. Because it is not pasteurized, it also carries food-safety considerations that pasteurized milk does not.",
    safetyNote: RAW_SAFETY,
    highlightNutrientIds: ["calcium", "protein", "vitamin-b12"],
    nutrients: v({
      energy: 61, protein: 3.2, "total-fat": 3.3, carbohydrate: 4.8, fibre: 0,
      "vitamin-a": 50, "vitamin-d": 0.1, "vitamin-k2": 0.6, riboflavin: 0.18, "vitamin-b12": 0.45,
      calcium: 113, iron: 0.03, magnesium: 10, zinc: 0.37, potassium: 132,
      "saturated-fat": 1.9, "monounsaturated-fat": 0.8, "polyunsaturated-fat": 0.2, "omega-3": 0.07,
      cholesterol: 10, choline: 14,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [2, 3, 4],
    sources: ILLUSTRATIVE,
  },
  {
    id: 2,
    slug: "pasteurized-milk",
    name: "Pasteurized Whole Cow Milk",
    tagline: "Heat-treated whole cow milk, commonly vitamin D fortified.",
    categoryId: 1,
    overview: "Whole cow milk that has been pasteurized to reduce microbial load.",
    overviewMore:
      "Many commercial versions are homogenized and fortified with vitamin D, which is why its vitamin D value differs from raw milk in this data.",
    highlightNutrientIds: ["calcium", "protein", "vitamin-d"],
    nutrients: v({
      energy: 61, protein: 3.2, "total-fat": 3.3, carbohydrate: 4.8, fibre: 0,
      "vitamin-a": 46, "vitamin-d": 1.3, "vitamin-k2": 0.5, riboflavin: 0.17, "vitamin-b12": 0.45,
      calcium: 113, iron: 0.03, magnesium: 10, zinc: 0.37, potassium: 132,
      "saturated-fat": 1.9, "monounsaturated-fat": 0.8, "polyunsaturated-fat": 0.2, "omega-3": 0.07,
      cholesterol: 10, choline: 14,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [1, 3, 4],
    sources: ILLUSTRATIVE,
  },
  {
    id: 3,
    slug: "raw-goat-milk",
    name: "Raw Goat Milk",
    tagline: "Unpasteurized whole milk from goats.",
    categoryId: 1,
    overview: "Whole goat milk that has not been heat-treated.",
    overviewMore:
      "Several of its values are missing in this data on purpose: missing values are shown as \"No data\" and are never treated as zero.",
    safetyNote: RAW_SAFETY,
    highlightNutrientIds: ["calcium", "protein", "vitamin-a"],
    nutrients: v({
      energy: 69, protein: 3.6, "total-fat": 4.1, carbohydrate: 4.5, fibre: 0,
      "vitamin-a": 57, "vitamin-d": 0.1, "vitamin-k2": null, riboflavin: 0.14, "vitamin-b12": 0.07,
      calcium: 134, iron: 0.05, magnesium: 14, zinc: 0.3, potassium: 204,
      "saturated-fat": 2.7, "monounsaturated-fat": 1.1, "polyunsaturated-fat": 0.15, "omega-3": null,
      cholesterol: 11, choline: 15,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [1, 2, 4],
    sources: ILLUSTRATIVE,
  },
  {
    id: 4,
    slug: "kefir",
    name: "Plain Kefir",
    tagline: "Fermented whole-milk drink made with kefir grains.",
    categoryId: 1,
    overview: "A tangy fermented milk drink with a similar macronutrient profile to the milk it is made from.",
    overviewMore: "Fermentation changes its microbial content, which this table does not capture.",
    highlightNutrientIds: ["calcium", "protein", "vitamin-b12"],
    nutrients: v({
      energy: 60, protein: 3.3, "total-fat": 3.3, carbohydrate: 4.5, fibre: 0,
      "vitamin-a": 40, "vitamin-d": null, "vitamin-k2": null, riboflavin: 0.17, "vitamin-b12": 0.4,
      calcium: 120, iron: 0.05, magnesium: 12, zinc: 0.4, potassium: 150,
      "saturated-fat": 2.1, "monounsaturated-fat": 0.9, "polyunsaturated-fat": 0.1, "omega-3": null,
      cholesterol: 10, choline: null,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [1, 5, 2],
    sources: ILLUSTRATIVE,
  },
  {
    id: 5,
    slug: "greek-yogurt",
    name: "Plain Greek Yogurt",
    tagline: "Strained, thick whole-milk yogurt.",
    categoryId: 1,
    overview: "Strained yogurt with more protein per 100 g than milk.",
    highlightNutrientIds: ["protein", "calcium", "vitamin-b12"],
    nutrients: v({
      energy: 97, protein: 9, "total-fat": 5, carbohydrate: 4, fibre: 0,
      "vitamin-a": 27, "vitamin-d": null, "vitamin-k2": null, riboflavin: 0.27, "vitamin-b12": 0.75,
      calcium: 100, iron: 0.04, magnesium: 11, zinc: 0.5, potassium: 141,
      "saturated-fat": 3.2, "monounsaturated-fat": 1.3, "polyunsaturated-fat": 0.2, "omega-3": null,
      cholesterol: 13, choline: 15,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [4, 1, 2],
    sources: ILLUSTRATIVE,
  },
  {
    id: 6,
    slug: "butter",
    name: "Butter",
    tagline: "Churned cream; mostly milk fat.",
    categoryId: 1,
    overview: "Mostly fat, with small amounts of protein and carbohydrate.",
    overviewMore: "Fat-soluble vitamins such as A and K2 vary with the cow's feed.",
    highlightNutrientIds: ["total-fat", "vitamin-a", "vitamin-k2"],
    nutrients: v({
      energy: 717, protein: 0.85, "total-fat": 81, carbohydrate: 0.06, fibre: 0,
      "vitamin-a": 684, "vitamin-d": 1.5, "vitamin-k2": 10, riboflavin: 0.03, "vitamin-b12": 0.17,
      calcium: 24, iron: 0.02, magnesium: 2, zinc: 0.09, potassium: 24,
      "saturated-fat": 51, "monounsaturated-fat": 21, "polyunsaturated-fat": 3, "omega-3": 0.3,
      cholesterol: 215, choline: 19,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [7, 1, 5],
    sources: ILLUSTRATIVE,
  },
  {
    id: 7,
    slug: "ghee",
    name: "Ghee",
    tagline: "Clarified butter with milk solids removed.",
    categoryId: 1,
    overview: "Butter simmered and strained until it is almost pure fat.",
    overviewMore: "Most vitamin and mineral values are missing here and are shown as \"No data\".",
    highlightNutrientIds: ["total-fat", "vitamin-a", "energy"],
    nutrients: v({
      energy: 876, protein: 0.3, "total-fat": 99.5, carbohydrate: 0, fibre: 0,
      "vitamin-a": 840, "vitamin-d": null, "vitamin-k2": null, riboflavin: null, "vitamin-b12": null,
      calcium: 4, iron: null, magnesium: null, zinc: null, potassium: null,
      "saturated-fat": 62, "monounsaturated-fat": 29, "polyunsaturated-fat": 3.7, "omega-3": 0.4,
      cholesterol: 256, choline: null,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [6, 1, 4],
    sources: ILLUSTRATIVE,
  },
  {
    id: 8,
    slug: "sardines",
    name: "Sardines",
    tagline: "Small oily fish, canned with soft edible bones.",
    categoryId: 2,
    overview: "Small oily fish eaten whole, including the soft bones.",
    overviewMore: "Values shown are for canned sardines in oil, drained, with bones.",
    highlightNutrientIds: ["vitamin-b12", "calcium", "protein"],
    nutrients: v({
      energy: 208, protein: 24.6, "total-fat": 11.5, carbohydrate: 0, fibre: 0,
      "vitamin-a": 32, "vitamin-d": 4.8, "vitamin-k2": null, riboflavin: 0.23, "vitamin-b12": 8.9,
      calcium: 382, iron: 2.9, magnesium: 39, zinc: 1.3, potassium: 397,
      "saturated-fat": 1.5, "monounsaturated-fat": 3.9, "polyunsaturated-fat": 4.5, "omega-3": 1.5,
      cholesterol: 142, choline: 76,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [9],
    sources: ILLUSTRATIVE,
  },
  {
    id: 9,
    slug: "beef-liver",
    name: "Beef Liver",
    tagline: "Nutrient-dense organ meat.",
    categoryId: 3,
    overview: "Very high in several vitamins and minerals per 100 g.",
    overviewMore:
      "Its preformed vitamin A is far above the daily reference value, which is why the vitamin A row also shows an upper intake limit as a separate note.",
    highlightNutrientIds: ["vitamin-a", "vitamin-b12", "iron"],
    nutrients: v({
      energy: 135, protein: 20.4, "total-fat": 3.6, carbohydrate: 3.9, fibre: 0,
      "vitamin-a": 4968, "vitamin-d": 1.1, "vitamin-k2": null, riboflavin: 2.8, "vitamin-b12": 59,
      calcium: 5, iron: 4.9, magnesium: 18, zinc: 4, potassium: 313,
      "saturated-fat": 1.2, "monounsaturated-fat": 0.5, "polyunsaturated-fat": 0.7, "omega-3": null,
      cholesterol: 275, choline: 333,
      ...ANIMAL_ANTI,
    }),
    relatedFoodIds: [8],
    sources: ILLUSTRATIVE,
  },
  {
    id: 10,
    slug: "almond-milk",
    name: "Almond Milk (unsweetened)",
    tagline: "Plant milk made from ground almonds and water.",
    categoryId: 4,
    overview: "A low-calorie plant milk. Many commercial versions are fortified.",
    overviewMore:
      "Included to show antinutrients in action. Fortification varies by brand, so unknown fortified values are shown as \"No data\".",
    highlightNutrientIds: ["calcium", "energy", "vitamin-d"],
    nutrients: v({
      energy: 15, protein: 0.6, "total-fat": 1.2, carbohydrate: 0.3, fibre: 0.2,
      "vitamin-a": null, "vitamin-d": 1.2, "vitamin-k2": null, riboflavin: null, "vitamin-b12": null,
      calcium: 184, iron: 0.3, magnesium: 7, zinc: 0.1, potassium: 67,
      "saturated-fat": 0.1, "monounsaturated-fat": 0.7, "polyunsaturated-fat": 0.3, "omega-3": null,
      cholesterol: 0, choline: null,
      oxalates: 15, phytates: 60, lectins: [null, "low"],
    }),
    relatedFoodIds: [11, 1],
    sources: ILLUSTRATIVE,
  },
  {
    id: 11,
    slug: "soy-milk",
    name: "Soy Milk (unsweetened)",
    tagline: "Plant milk made from soybeans and water.",
    categoryId: 4,
    overview: "A plant milk with more protein than most other plant milks.",
    overviewMore: "Included to show antinutrients in action. Values vary by brand and processing.",
    highlightNutrientIds: ["protein", "calcium", "magnesium"],
    nutrients: v({
      energy: 33, protein: 2.8, "total-fat": 1.6, carbohydrate: 1.7, fibre: 0.5,
      "vitamin-a": null, "vitamin-d": null, "vitamin-k2": null, riboflavin: null, "vitamin-b12": null,
      calcium: 25, iron: 0.6, magnesium: 25, zinc: 0.2, potassium: 118,
      "saturated-fat": 0.2, "monounsaturated-fat": 0.3, "polyunsaturated-fat": 0.9, "omega-3": 0.1,
      cholesterol: 0, choline: null,
      oxalates: 20, phytates: 95, lectins: [null, "moderate"],
    }),
    relatedFoodIds: [10, 1],
    sources: ILLUSTRATIVE,
  },
];

// ---- Integrity checks (run once at module load, in dev and build) ----------
const seen = new Set<string>();
for (const f of FOODS) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug)) throw new Error(`Bad slug: ${f.slug}`);
  if (f.slug.includes("-vs-")) throw new Error(`Slug must not contain "-vs-": ${f.slug}`);
  if (seen.has(f.slug)) throw new Error(`Duplicate slug: ${f.slug}`);
  seen.add(f.slug);
  if (f.highlightNutrientIds.length > 3) throw new Error(`Max 3 highlights: ${f.slug}`);
}
const ids = new Set(FOODS.map((f) => f.id));
for (const f of FOODS) {
  for (const rid of f.relatedFoodIds) {
    if (!ids.has(rid) || rid === f.id) throw new Error(`Bad related id ${rid} on ${f.slug}`);
  }
}