import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { loadItemCatalog, type ItemCatalog } from "@/db/item-queries";
import type { Item, ItemGroup, ItemRelationKind } from "@/data/item-types";

/**
 * Data-access layer for items. The catalogue is read once and cached with the
 * same "catalog" tag as foods, so `revalidateTag("catalog", "max")` refreshes both.
 */
async function getItemCatalog(): Promise<ItemCatalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return loadItemCatalog(db);
}

export async function getAllItems(): Promise<Item[]> {
  return (await getItemCatalog()).items;
}

export async function getItemBySlug(slug: string): Promise<Item | undefined> {
  return (await getItemCatalog()).items.find((i) => i.slug === slug);
}

export async function getItemGroups(): Promise<ItemGroup[]> {
  return (await getItemCatalog()).groups;
}

export async function getBrowseGroups(): Promise<ItemGroup[]> {
  return (await getItemGroups()).filter((g) => g.isBrowse);
}

export async function getGroup(id: number): Promise<ItemGroup | undefined> {
  return (await getItemGroups()).find((g) => g.id === id);
}

export async function getGroupBySlug(slug: string): Promise<ItemGroup | undefined> {
  return (await getItemGroups()).find((g) => g.slug === slug);
}

/** The group, its ancestors from the top (for breadcrumbs), excluding the group itself. */
export async function getGroupAncestors(group: ItemGroup): Promise<ItemGroup[]> {
  const groups = await getItemGroups();
  const byId = new Map(groups.map((g) => [g.id, g]));
  const out: ItemGroup[] = [];
  let parent = group.parentId ? byId.get(group.parentId) : undefined;
  while (parent) {
    out.unshift(parent);
    parent = parent.parentId ? byId.get(parent.parentId) : undefined;
  }
  return out;
}

/** The group and every group below it. */
export async function getGroupAndDescendantIds(group: ItemGroup): Promise<Set<number>> {
  const groups = await getItemGroups();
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
  return ids;
}

/** Items in a group or any group below it. */
export async function getItemsInGroup(group: ItemGroup): Promise<Item[]> {
  const ids = await getGroupAndDescendantIds(group);
  return (await getAllItems()).filter((i) => i.groupIds.some((id) => ids.has(id)));
}

export async function getChildGroups(group: ItemGroup): Promise<ItemGroup[]> {
  return (await getItemGroups()).filter((g) => g.parentId === group.id);
}

export async function getRelatedItems(item: Item, kinds: ItemRelationKind[]): Promise<Item[]> {
  const all = await getAllItems();
  const byId = new Map(all.map((i) => [i.id, i]));
  return item.related
    .filter((r) => kinds.includes(r.kind))
    .map((r) => byId.get(r.itemId))
    .filter((i): i is Item => !!i);
}

/** Same primary group, excluding the item itself and its related items. */
export async function getMoreFromGroup(item: Item): Promise<Item[]> {
  const exclude = new Set([item.id, ...item.related.map((r) => r.itemId)]);
  return (await getAllItems()).filter((i) => i.primaryGroupId === item.primaryGroupId && !exclude.has(i.id));
}