import type { NutrientDef, SectionId } from "./types";

/** Fixed section order, used on every food and comparison page. */
export const SECTIONS: { id: SectionId; title: string }[] = [
  { id: "macronutrients", title: "Macronutrients" },
  { id: "vitamins", title: "Vitamins" },
  { id: "minerals", title: "Minerals" },
  { id: "fatty-acids", title: "Fatty Acids" },
  { id: "other-compounds", title: "Other Compounds" },
  { id: "antinutrients", title: "Antinutrients" },
];

/**
 * Nutrient definitions. All amounts everywhere in the app are per 100 g.
 *
 * `classification` is the ONLY source of bar/pill colour:
 *   desirable   -> green (more is the "good" direction)
 *   undesirable -> red   (more is the "bad" direction)
 *   neutral     -> grey  (context-dependent or unknown)
 *
 * `reference` values are US FDA Daily Values (adults, 2,000 kcal diet) and are
 * labelled "DV". They are reference values, not personal recommendations.
 * `upperLimit` is shown as a separate note, never as a reference.
 */
export const NUTRIENTS: NutrientDef[] = [
  // ---- Macronutrients
  { id: "energy", name: "Energy", section: "macronutrients", unit: "kcal", classification: "neutral", iconKey: "flame", reference: { amount: 2000, label: "DV" } },
  { id: "water", name: "Water", section: "macronutrients", unit: "g", classification: "neutral", iconKey: "droplet" },
  { id: "protein", name: "Protein", section: "macronutrients", unit: "g", classification: "desirable", iconKey: "meat", reference: { amount: 50, label: "DV" } },
  { id: "total-fat", name: "Total fat", section: "macronutrients", unit: "g", classification: "neutral", iconKey: "droplet", reference: { amount: 78, label: "DV" } },
  { id: "carbohydrate", name: "Carbohydrate", section: "macronutrients", unit: "g", classification: "neutral", iconKey: "bolt", reference: { amount: 275, label: "DV" } },
  { id: "fibre", name: "Dietary fibre", section: "macronutrients", unit: "g", classification: "desirable", iconKey: "leaf", reference: { amount: 28, label: "DV" } },
  { id: "total-sugars", name: "Total sugars", section: "macronutrients", unit: "g", classification: "neutral", iconKey: "bolt" },
  { id: "added-sugars", name: "Added sugars", section: "macronutrients", unit: "g", classification: "undesirable", iconKey: "bolt", reference: { amount: 50, label: "DV" } },

  // ---- Vitamins
  {
    id: "vitamin-a", name: "Vitamin A (retinol, RAE)", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "sun",
    reference: { amount: 900, label: "DV" },
    upperLimit: { amount: 3000, note: "Upper intake limit for preformed vitamin A: 3,000 µg/day (adults). A limit, not a target." },
  },
  { id: "beta-carotene", name: "Beta-carotene", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "leaf" },
  { id: "vitamin-d", name: "Vitamin D", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "sun", reference: { amount: 20, label: "DV" } },
  { id: "vitamin-e", name: "Vitamin E (alpha-tocopherol)", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "shield", reference: { amount: 15, label: "DV" } },
  { id: "vitamin-k1", name: "Vitamin K1 (phylloquinone)", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "leaf", reference: { amount: 120, label: "DV" } },
  { id: "vitamin-k2", name: "Vitamin K2 (MK-4)", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "bone" },
  { id: "vitamin-k2-mk7", name: "Vitamin K2 (MK-7)", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "bone" },
  { id: "vitamin-k2-mk9", name: "Vitamin K2 (MK-9)", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "bone" },
  { id: "thiamin", name: "Thiamin (B1)", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "bolt", reference: { amount: 1.2, label: "DV" } },
  { id: "riboflavin", name: "Riboflavin (B2)", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "bolt", reference: { amount: 1.3, label: "DV" } },
  { id: "niacin", name: "Niacin (B3)", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "bolt", reference: { amount: 16, label: "DV" } },
  { id: "pantothenic-acid", name: "Pantothenic acid (B5)", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "bolt", reference: { amount: 5, label: "DV" } },
  { id: "vitamin-b6", name: "Vitamin B6", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "brain", reference: { amount: 1.7, label: "DV" } },
  { id: "folate", name: "Folate", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "leaf", reference: { amount: 400, label: "DV" } },
  { id: "vitamin-b12", name: "Vitamin B12", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "brain", reference: { amount: 2.4, label: "DV" } },
  { id: "vitamin-c", name: "Vitamin C", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "shield", reference: { amount: 90, label: "DV" } },

  // ---- Minerals
  { id: "calcium", name: "Calcium", section: "minerals", unit: "mg", classification: "desirable", iconKey: "bone", reference: { amount: 1300, label: "DV" } },
  { id: "iron", name: "Iron", section: "minerals", unit: "mg", classification: "desirable", iconKey: "atom", reference: { amount: 18, label: "DV" } },
  { id: "magnesium", name: "Magnesium", section: "minerals", unit: "mg", classification: "desirable", iconKey: "atom", reference: { amount: 420, label: "DV" } },
  { id: "phosphorus", name: "Phosphorus", section: "minerals", unit: "mg", classification: "neutral", iconKey: "atom", reference: { amount: 1250, label: "DV" } },
  { id: "potassium", name: "Potassium", section: "minerals", unit: "mg", classification: "desirable", iconKey: "salt", reference: { amount: 4700, label: "DV" } },
  { id: "sodium", name: "Sodium", section: "minerals", unit: "mg", classification: "neutral", iconKey: "salt", reference: { amount: 2300, label: "DV" } },
  { id: "zinc", name: "Zinc", section: "minerals", unit: "mg", classification: "desirable", iconKey: "shield", reference: { amount: 11, label: "DV" } },
  { id: "copper", name: "Copper", section: "minerals", unit: "mg", classification: "desirable", iconKey: "atom", reference: { amount: 0.9, label: "DV" } },
  { id: "manganese", name: "Manganese", section: "minerals", unit: "mg", classification: "desirable", iconKey: "atom", reference: { amount: 2.3, label: "DV" } },
  { id: "selenium", name: "Selenium", section: "minerals", unit: "µg", classification: "desirable", iconKey: "shield", reference: { amount: 55, label: "DV" } },
  { id: "iodine", name: "Iodine", section: "minerals", unit: "µg", classification: "desirable", iconKey: "fish", reference: { amount: 150, label: "DV" } },

  // ---- Fatty acids
  { id: "saturated-fat", name: "Saturated fat", section: "fatty-acids", unit: "g", classification: "neutral", iconKey: "droplet", reference: { amount: 20, label: "DV" } },
  { id: "monounsaturated-fat", name: "Monounsaturated fat", section: "fatty-acids", unit: "g", classification: "neutral", iconKey: "droplet" },
  { id: "polyunsaturated-fat", name: "Polyunsaturated fat", section: "fatty-acids", unit: "g", classification: "neutral", iconKey: "droplet" },
  { id: "linoleic-acid", name: "Linoleic acid (omega-6)", section: "fatty-acids", unit: "g", classification: "neutral", iconKey: "droplet" },
  { id: "alpha-linolenic-acid", name: "Alpha-linolenic acid (ALA)", section: "fatty-acids", unit: "g", classification: "desirable", iconKey: "leaf" },
  { id: "epa", name: "EPA", section: "fatty-acids", unit: "g", classification: "desirable", iconKey: "fish" },
  { id: "dha", name: "DHA", section: "fatty-acids", unit: "g", classification: "desirable", iconKey: "fish" },
  { id: "omega-3", name: "Omega-3 (total)", section: "fatty-acids", unit: "g", classification: "desirable", iconKey: "fish" },
  { id: "cla", name: "Conjugated linoleic acid (CLA)", section: "fatty-acids", unit: "g", classification: "desirable", iconKey: "droplet" },
  { id: "trans-fat", name: "Trans fat", section: "fatty-acids", unit: "g", classification: "undesirable", iconKey: "droplet" },

  // ---- Other compounds
  { id: "cholesterol", name: "Cholesterol", section: "other-compounds", unit: "mg", classification: "neutral", iconKey: "heart", reference: { amount: 300, label: "DV" } },
  { id: "choline", name: "Choline", section: "other-compounds", unit: "mg", classification: "desirable", iconKey: "brain", reference: { amount: 550, label: "DV" } },

  // ---- Antinutrients (undesirable => red bars)
  { id: "oxalates", name: "Oxalates", section: "antinutrients", unit: "mg", classification: "undesirable", iconKey: "flask" },
  { id: "phytates", name: "Phytates (phytic acid)", section: "antinutrients", unit: "mg", classification: "undesirable", iconKey: "flask" },
  // Lectins have no standard unit, so datasets give a level only (amount = null).
  { id: "lectins", name: "Lectins", section: "antinutrients", unit: "", classification: "undesirable", iconKey: "flask" },
];

const BY_ID = new Map(NUTRIENTS.map((n) => [n.id, n]));

export function getNutrientDef(id: string): NutrientDef | undefined {
  return BY_ID.get(id);
}