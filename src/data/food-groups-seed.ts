/**
 * Food group families for the whole food world, so diets and goals can target a
 * family ("Grains", "Seed & vegetable oils") even before every food has a page.
 *
 * The seed only ADDS groups. Existing groups keep their ids, slugs and names (foods point
 * at them); it only fills missing descriptions and sets the display order.
 * Array order = display order. Parents come before children.
 */

export interface FoodGroupSeed {
  slug: string;
  name: string;
  description: string;
  parent: string | null;
  kind: "family" | "tag";
  /** Browse families get a directory section, a category page and appear in breadcrumbs. */
  browse?: boolean;
}

/**
 * Name changes applied only if the stored name still equals `from` (never overrides your edits).
 * Empty for now: the foods verify script compares group names with src/data/foods.ts,
 * so renames ("Seafood" -> "Fish & seafood") wait until that file is updated too.
 */
export const FOOD_GROUP_RENAMES: { slug: string; from: string; to: string }[] = [];

export const FOOD_GROUPS: FoodGroupSeed[] = [
  { slug: "animal-foods", name: "Animal foods", description: "Meat, organs, fish, eggs and dairy.", parent: null, kind: "family" },
  { slug: "meat-poultry", name: "Meat & poultry", description: "Muscle meat from land animals and birds.", parent: "animal-foods", kind: "family", browse: true },
  { slug: "red-meat", name: "Red meat", description: "Beef, lamb, goat and other red meats.", parent: "meat-poultry", kind: "family" },
  { slug: "poultry", name: "Poultry", description: "Chicken, duck, turkey and other birds.", parent: "meat-poultry", kind: "family" },
  { slug: "organ-meats", name: "Organ Meats", description: "Liver, heart, kidney and other offal.", parent: "animal-foods", kind: "family", browse: true },
  { slug: "seafood", name: "Seafood", description: "Fish, shellfish and other foods from water.", parent: "animal-foods", kind: "family", browse: true },
  { slug: "oily-fish", name: "Oily fish", description: "Sardines, mackerel, salmon and other fatty fish.", parent: "seafood", kind: "family" },
  { slug: "eggs", name: "Eggs", description: "Eggs from hens, ducks, quail and other birds.", parent: "animal-foods", kind: "family", browse: true },
  { slug: "dairy", name: "Dairy", description: "Milk and foods made from it.", parent: "animal-foods", kind: "family", browse: true },
  { slug: "milk", name: "Milk", description: "Cow, goat and other animal milks.", parent: "dairy", kind: "family" },
  { slug: "fermented-dairy", name: "Fermented dairy", description: "Kefir, yogurt and other cultured dairy.", parent: "dairy", kind: "family" },
  { slug: "dairy-fats", name: "Dairy fats", description: "Butter, ghee and cream.", parent: "dairy", kind: "family" },

  { slug: "plant-foods", name: "Plant foods", description: "Vegetables, fruit, grains, legumes, nuts and seeds.", parent: null, kind: "family" },
  { slug: "vegetables", name: "Vegetables", description: "Leaves, roots, stems and other vegetables.", parent: "plant-foods", kind: "family", browse: true },
  { slug: "starchy-vegetables", name: "Starchy vegetables", description: "Potatoes, sweet potatoes, cassava and other starchy roots.", parent: "vegetables", kind: "family" },
  { slug: "fruit", name: "Fruit", description: "Berries, tree fruit, melons and other fruit.", parent: "plant-foods", kind: "family", browse: true },
  { slug: "grains", name: "Grains", description: "Wheat, rice, oats, corn and other cereal grains.", parent: "plant-foods", kind: "family", browse: true },
  { slug: "whole-grains", name: "Whole grains", description: "Grains eaten with the bran and germ.", parent: "grains", kind: "family" },
  { slug: "refined-grains", name: "Refined grains", description: "White flour, white rice and other milled grains.", parent: "grains", kind: "family" },
  { slug: "legumes", name: "Legumes", description: "Beans, lentils, peas, peanuts and soy.", parent: "plant-foods", kind: "family", browse: true },
  { slug: "soy-foods", name: "Soy foods", description: "Soybeans, tofu, tempeh and other soy products.", parent: "legumes", kind: "family" },
  { slug: "nuts-seeds", name: "Nuts & seeds", description: "Almonds, walnuts, pumpkin seeds and other nuts and seeds.", parent: "plant-foods", kind: "family", browse: true },
  { slug: "plant-milks", name: "Plant Milks", description: "Almond, soy, oat and other plant-based milk drinks.", parent: "plant-foods", kind: "family", browse: true },

  { slug: "fats-oils", name: "Fats & oils", description: "Cooking and eating fats from animals and plants.", parent: null, kind: "family", browse: true },
  { slug: "animal-fats", name: "Animal fats", description: "Tallow, lard, butter and ghee.", parent: "fats-oils", kind: "family" },
  { slug: "traditional-plant-oils", name: "Traditional plant oils", description: "Olive, coconut and palm oil, pressed from the fruit.", parent: "fats-oils", kind: "family" },
  { slug: "seed-vegetable-oils", name: "Seed & vegetable oils", description: "Soybean, canola, sunflower, corn and similar refined oils.", parent: "fats-oils", kind: "family" },

  { slug: "sweeteners", name: "Sweeteners", description: "Sugar, honey, syrups and other sweeteners.", parent: null, kind: "family", browse: true },
  { slug: "refined-sugar", name: "Refined sugar", description: "White and brown table sugar and high-fructose syrups.", parent: "sweeteners", kind: "family" },
  { slug: "natural-sweeteners", name: "Natural sweeteners", description: "Raw honey, maple syrup, dates and similar.", parent: "sweeteners", kind: "family" },

  { slug: "beverages", name: "Beverages", description: "Water, tea, coffee, alcohol and other drinks.", parent: null, kind: "family", browse: true },
  { slug: "coffee-tea", name: "Coffee & tea", description: "Brewed coffee, tea and herbal infusions.", parent: "beverages", kind: "family" },
  { slug: "alcohol", name: "Alcohol", description: "Beer, wine, spirits and other alcoholic drinks.", parent: "beverages", kind: "family" },
  { slug: "sugary-drinks", name: "Sugary drinks", description: "Soda, sweetened juice and energy drinks.", parent: "beverages", kind: "family" },

  { slug: "processed-foods", name: "Processed & packaged foods", description: "Factory-made foods: snacks, fast food, ready meals and other ultra-processed products.", parent: null, kind: "family", browse: true },

  { slug: "raw-unpasteurized", name: "Raw (unpasteurized)", description: "Foods eaten raw, not heat-treated.", parent: null, kind: "tag" },
  { slug: "fermented", name: "Fermented", description: "Foods made with live cultures or natural fermentation.", parent: null, kind: "tag" },
];