import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import type { Item, ItemGroup, ItemRelationKind, ItemRole, ItemSource, GroupKind } from "@/data/item-types";

export interface ItemCatalog {
  items: Item[];
  groups: ItemGroup[];
}

/**
 * Loads everything the item pages need (published items only) and assembles the
 * UI shapes. Plain, serialisable output with no Next.js dependency, so it can be
 * cached by the data layer and also run by scripts. Fine for a few hundred items.
 */
export async function loadItemCatalog(db: Db): Promise<ItemCatalog> {
  const [groupRows, itemRows, memberRows, relationRows, sourceRows] = await Promise.all([
    db.select().from(schema.groups).where(eq(schema.groups.domain, "item")).orderBy(asc(schema.groups.sortOrder), asc(schema.groups.id)),
    db.select().from(schema.items).where(eq(schema.items.status, "published")).orderBy(asc(schema.items.id)),
    db.select().from(schema.itemGroupMembers),
    db.select().from(schema.itemRelations).orderBy(asc(schema.itemRelations.itemId), asc(schema.itemRelations.rank)),
    db
      .select({ link: schema.itemSources, source: schema.sources })
      .from(schema.itemSources)
      .innerJoin(schema.sources, eq(schema.sources.id, schema.itemSources.sourceId))
      .orderBy(asc(schema.sources.evidenceTier), asc(schema.sources.id)),
  ]);

  const groups: ItemGroup[] = groupRows.map((g) => ({
    id: g.id,
    slug: g.slug,
    name: g.name,
    ...(g.description ? { description: g.description } : {}),
    parentId: g.parentId,
    kind: g.kind as GroupKind,
    isBrowse: g.isBrowse,
    sortOrder: g.sortOrder,
  }));

  const publishedIds = new Set(itemRows.map((i) => i.id));

  const groupIdsByItem = new Map<number, number[]>();
  for (const m of memberRows) {
    const list = groupIdsByItem.get(m.itemId) ?? [];
    list.push(m.groupId);
    groupIdsByItem.set(m.itemId, list);
  }

  const relatedByItem = new Map<number, Item["related"]>();
  for (const r of relationRows) {
    if (!publishedIds.has(r.relatedItemId)) continue;
    const list = relatedByItem.get(r.itemId) ?? [];
    list.push({ itemId: r.relatedItemId, kind: r.kind as ItemRelationKind });
    relatedByItem.set(r.itemId, list);
  }

  const sourcesByItem = new Map<number, ItemSource[]>();
  for (const { link, source } of sourceRows) {
    const list = sourcesByItem.get(link.itemId) ?? [];
    list.push({
      id: source.id,
      slug: source.slug,
      title: source.title,
      ...(source.authorOrOrg ? { authorOrOrg: source.authorOrOrg } : {}),
      ...(source.year !== null ? { year: source.year } : {}),
      ...(source.url ? { url: source.url } : {}),
      sourceType: source.sourceType,
      tier: source.evidenceTier,
      ...(link.note ? { note: link.note } : {}),
      ...(link.locator ? { locator: link.locator } : {}),
    });
    sourcesByItem.set(link.itemId, list);
  }

  const items: Item[] = itemRows.map((i) => ({
    id: i.id,
    slug: i.slug,
    name: i.name,
    ...(i.tagline ? { tagline: i.tagline } : {}),
    overview: i.overview,
    ...(i.overviewMore ? { overviewMore: i.overviewMore } : {}),
    ...(i.safetyNote ? { safetyNote: i.safetyNote } : {}),
    ...(i.materialNote ? { materialNote: i.materialNote } : {}),
    ...(i.role ? { role: i.role as ItemRole } : {}),
    primaryGroupId: i.primaryGroupId,
    groupIds: groupIdsByItem.get(i.id) ?? [i.primaryGroupId],
    related: relatedByItem.get(i.id) ?? [],
    sources: sourcesByItem.get(i.id) ?? [],
  }));

  return { items, groups };
}