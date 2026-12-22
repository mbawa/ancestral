import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { loadDietCatalog, type DietCatalog } from "@/db/diet-queries";
import type { Diet } from "@/data/diet-view-types";

/** Cached with the shared "catalog" tag, like the other catalogues. */
async function getDietCatalog(): Promise<DietCatalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return loadDietCatalog(db);
}

export async function getAllDiets(): Promise<Diet[]> {
  return (await getDietCatalog()).diets;
}

export async function getDietBySlug(slug: string): Promise<Diet | undefined> {
  return (await getDietCatalog()).diets.find((d) => d.slug === slug);
}