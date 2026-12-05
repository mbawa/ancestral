import { CATEGORIES, FOODS } from "@/data/foods";
import type { Food, FoodCategory } from "@/data/types";

/**
 * Data-access layer. Every function is async and returns plain objects so the
 * static arrays can later be swapped for Drizzle queries with no UI changes.
 */

export async function getAllFoods(): Promise<Food[]> {
  return FOODS;
}

export async function getFoodBySlug(slug: string): Promise<Food | undefined> {
  return FOODS.find((f) => f.slug === slug);
}

export async function getFoodsByIds(ids: number[]): Promise<Food[]> {
  const byId = new Map(FOODS.map((f) => [f.id, f]));
  return ids.map((id) => byId.get(id)).filter((f): f is Food => !!f);
}

export async function getCategory(id: number): Promise<FoodCategory | undefined> {
  return CATEGORIES.find((c) => c.id === id);
}

export async function getAllCategories(): Promise<FoodCategory[]> {
  return CATEGORIES;
}

export async function getRelatedFoods(food: Food): Promise<Food[]> {
  return getFoodsByIds(food.relatedFoodIds);
}

/** Same-category foods, excluding the food itself and its related foods. */
export async function getMoreFromCategory(food: Food): Promise<Food[]> {
  const exclude = new Set([food.id, ...food.relatedFoodIds]);
  return FOODS.filter((f) => f.categoryId === food.categoryId && !exclude.has(f.id));
}