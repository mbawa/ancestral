import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { loadCatalog, type Catalog } from "@/db/queries";
import type { Food, FoodCategory, NutrientDef } from "@/data/types";

/**
 * Data-access layer. The whole catalogue is read from the database once and
 * cached (Cache Components). After importing or editing data, refresh it with
 * `revalidateTag("catalog", "max")` or wait for the cache lifetime to expire.
 */
async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return loadCatalog(db);
}

export async function getAllFoods(): Promise<Food[]> {
  return (await getCatalog()).foods;
}

export async function getFoodBySlug(slug: string): Promise<Food | undefined> {
  return (await getCatalog()).foods.find((f) => f.slug === slug);
}

export async function getFoodsByIds(ids: number[]): Promise<Food[]> {
  const { foods } = await getCatalog();
  const byId = new Map(foods.map((f) => [f.id, f]));
  return ids.map((id) => byId.get(id)).filter((f): f is Food => !!f);
}

export async function getCategory(id: number): Promise<FoodCategory | undefined> {
  return (await getCatalog()).categories.find((c) => c.id === id);
}

export async function getAllCategories(): Promise<FoodCategory[]> {
  return (await getCatalog()).categories;
}

export async function getNutrientDefs(): Promise<NutrientDef[]> {
  return (await getCatalog()).nutrients;
}

/** Curated rival pairs, by food id, in display order. */
export async function getPopularRivals(): Promise<{ foodAId: number; foodBId: number }[]> {
  return (await getCatalog()).rivals;
}

export async function getRelatedFoods(food: Food): Promise<Food[]> {
  return getFoodsByIds(food.relatedFoodIds);
}

/** Same-category foods, excluding the food itself and its related foods. */
export async function getMoreFromCategory(food: Food): Promise<Food[]> {
  const exclude = new Set([food.id, ...food.relatedFoodIds]);
  return (await getAllFoods()).filter((f) => f.categoryId === food.categoryId && !exclude.has(f.id));
}