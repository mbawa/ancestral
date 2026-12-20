import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { loadFoodGroupCatalog, type FoodGroup, type FoodGroupCatalog } from "@/db/food-group-queries";

/** Cached with the shared "catalog" tag, like the other catalogues. */
async function getFoodGroupCatalog(): Promise<FoodGroupCatalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return loadFoodGroupCatalog(db);
}

export async function getFoodGroups(): Promise<FoodGroup[]> {
  return (await getFoodGroupCatalog()).groups;
}

export async function getBrowseFoodGroups(): Promise<FoodGroup[]> {
  return (await getFoodGroups()).filter((g) => g.isBrowse);
}

export async function getFoodGroupBySlug(slug: string): Promise<FoodGroup | undefined> {
  return (await getFoodGroups()).find((g) => g.slug === slug);
}

export async function getFoodGroupAncestors(group: FoodGroup): Promise<FoodGroup[]> {
  const byId = new Map((await getFoodGroups()).map((g) => [g.id, g]));
  const out: FoodGroup[] = [];
  let parent = group.parentId ? byId.get(group.parentId) : undefined;
  while (parent) {
    out.unshift(parent);
    parent = parent.parentId ? byId.get(parent.parentId) : undefined;
  }
  return out;
}

export async function getFoodChildGroups(group: FoodGroup): Promise<FoodGroup[]> {
  return (await getFoodGroups()).filter((g) => g.parentId === group.id);
}

/** Ids of published foods in the group or any group below it. */
export async function getFoodIdsInGroup(group: FoodGroup): Promise<number[]> {
  const { groups, foodIdsByGroup } = await getFoodGroupCatalog();
  const ids = new Set<number>([group.id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const g of groups) {
      if (g.parentId !== null && ids.has(g.parentId) && !ids.has(g.id)) {
        ids.add(g.id);
        grew = true;
      }
    }
  }
  const foodIds = new Set<number>();
  for (const gid of ids) for (const fid of foodIdsByGroup[gid] ?? []) foodIds.add(fid);
  return [...foodIds];
}