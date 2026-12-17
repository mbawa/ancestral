import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { loadGoalCatalog, type GoalCatalog } from "@/db/goal-queries";
import type { Goal } from "@/data/goal-types";

/**
 * Data-access layer for goals. Cached with the shared "catalog" tag, so
 * `revalidateTag("catalog", "max")` refreshes foods, items, activities and goals together.
 */
async function getGoalCatalog(): Promise<GoalCatalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return loadGoalCatalog(db);
}

export async function getAllGoals(): Promise<Goal[]> {
  return (await getGoalCatalog()).goals;
}

export async function getGoalBySlug(slug: string): Promise<Goal | undefined> {
  return (await getGoalCatalog()).goals.find((g) => g.slug === slug);
}