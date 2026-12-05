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
  { id: "protein", name: "Protein", section: "macronutrients", unit: "g", classification: "desirable", iconKey: "meat", reference: { amount: 50, label: "DV" } },
  { id: "total-fat", name: "Total fat", section: "macronutrients", unit: "g", classification: "neutral", iconKey: "droplet", reference: { amount: 78, label: "DV" } },
  { id: "carbohydrate", name: "Carbohydrate", section: "macronutrients", unit: "g", classification: "neutral", iconKey: "bolt", reference: { amount: 275, label: "DV" } },
  { id: "fibre", name: "Dietary fibre", section: "macronutrients", unit: "g", classification: "desirable", iconKey: "leaf", reference: { amount: 28, label: "DV" } },

  // ---- Vitamins
  {
    id: "vitamin-a", name: "Vitamin A (retinol, RAE)", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "sun",
    reference: { amount: 900, label: "DV" },
    upperLimit: { amount: 3000, note: "Upper intake limit for preformed vitamin A: 3,000 µg/day (adults). A limit, not a target." },
  },
  { id: "vitamin-d", name: "Vitamin D", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "sun", reference: { amount: 20, label: "DV" } },
  { id: "vitamin-k2", name: "Vitamin K2 (MK-4)", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "bone" },
  { id: "riboflavin", name: "Riboflavin (B2)", section: "vitamins", unit: "mg", classification: "desirable", iconKey: "bolt", reference: { amount: 1.3, label: "DV" } },
  { id: "vitamin-b12", name: "Vitamin B12", section: "vitamins", unit: "µg", classification: "desirable", iconKey: "brain", reference: { amount: 2.4, label: "DV" } },

  // ---- Minerals
  { id: "calcium", name: "Calcium", section: "minerals", unit: "mg", classification: "desirable", iconKey: "bone", reference: { amount: 1300, label: "DV" } },
  { id: "iron", name: "Iron", section: "minerals", unit: "mg", classification: "desirable", iconKey: "atom", reference: { amount: 18, label: "DV" } },
  { id: "magnesium", name: "Magnesium", section: "minerals", unit: "mg", classification: "desirable", iconKey: "atom", reference: { amount: 420, label: "DV" } },
  { id: "zinc", name: "Zinc", section: "minerals", unit: "mg", classification: "desirable", iconKey: "shield", reference: { amount: 11, label: "DV" } },
  { id: "potassium", name: "Potassium", section: "minerals", unit: "mg", classification: "desirable", iconKey: "salt", reference: { amount: 4700, label: "DV" } },

  // ---- Fatty acids
  { id: "saturated-fat", name: "Saturated fat", section: "fatty-acids", unit: "g", classification: "neutral", iconKey: "droplet", reference: { amount: 20, label: "DV" } },
  { id: "monounsaturated-fat", name: "Monounsaturated fat", section: "fatty-acids", unit: "g", classification: "neutral", iconKey: "droplet" },
  { id: "polyunsaturated-fat", name: "Polyunsaturated fat", section: "fatty-acids", unit: "g", classification: "neutral", iconKey: "droplet" },
  { id: "omega-3", name: "Omega-3 (total)", section: "fatty-acids", unit: "g", classification: "desirable", iconKey: "fish" },

  // ---- Other compounds
  { id: "cholesterol", name: "Cholesterol", section: "other-compounds", unit: "mg", classification: "neutral", iconKey: "heart", reference: { amount: 300, label: "DV" } },
  { id: "choline", name: "Choline", section: "other-compounds", unit: "mg", classification: "desirable", iconKey: "brain", reference: { amount: 550, label: "DV" } },

  // ---- Antinutrients (undesirable => red bars)
  { id: "oxalates", name: "Oxalates", section: "antinutrients", unit: "mg", classification: "undesirable", iconKey: "flask" },
  { id: "phytates", name: "Phytates (phytic acid)", section: "antinutrients", unit: "mg", classification: "undesirable", iconKey: "flask" },
  // Lectins have no standard unit, so foods give a level only (amount = null).
  { id: "lectins", name: "Lectins", section: "antinutrients", unit: "", classification: "undesirable", iconKey: "flask" },
];

const BY_ID = new Map(NUTRIENTS.map((n) => [n.id, n]));

export function getNutrientDef(id: string): NutrientDef | undefined {
  return BY_ID.get(id);
}