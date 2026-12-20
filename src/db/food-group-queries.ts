import { asc } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import type { GroupKind, ItemGroup } from "@/data/item-types";

export type FoodGroup = ItemGroup;

export interface FoodGroupCatalog {
  groups: FoodGroup[];
  /** Published food ids that belong directly to each group (primary and extra memberships). */
  foodIdsByGroup: Record<number, number[]>;
}

/** All food groups plus which published foods sit in each. Plain output, cacheable. */
export async function loadFoodGroupCatalog(db: Db): Promise<FoodGroupCatalog> {
  const [groupRows, memberRows, foodRows] = await Promise.all([
    db.select().from(schema.foodGroups).orderBy(asc(schema.foodGroups.sortOrder), asc(schema.foodGroups.id)),
    db.select().from(schema.foodGroupMembers),
    db.select({ id: schema.foods.id, status: schema.foods.status }).from(schema.foods),
  ]);
  const published = new Set(foodRows.filter((f) => f.status === "published").map((f) => f.id));

  const groups: FoodGroup[] = groupRows.map((g) => ({
    id: g.id,
    slug: g.slug,
    name: g.name,
    ...(g.description ? { description: g.description } : {}),
    parentId: g.parentId,
    kind: g.kind as GroupKind,
    isBrowse: g.isBrowse,
    sortOrder: g.sortOrder,
  }));

  const foodIdsByGroup: Record<number, number[]> = {};
  for (const m of memberRows) {
    if (!published.has(m.foodId)) continue;
    (foodIdsByGroup[m.groupId] ??= []).push(m.foodId);
  }
  return { groups, foodIdsByGroup };
}