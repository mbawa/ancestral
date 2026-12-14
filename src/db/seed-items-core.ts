import { eq, inArray } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import {
  ITEM_GROUPS,
  ITEM_RELATIONS,
  ITEM_SOURCES,
  ITEMS,
  ITEMS_PLACEHOLDER_SOURCE_SLUG,
} from "@/data/items-seed";

/**
 * Bootstrap import of the item groups, items, relations and sources.
 *
 * Same rules as the food seed: every insert uses ON CONFLICT DO NOTHING, so
 * running it again never overwrites edits made in the database, and every step
 * is idempotent (the Neon HTTP driver has no transactions, so a failed run is
 * simply re-run).
 */

export interface ItemSeedResult {
  sources: number;
  groups: number;
  items: number;
  memberships: number;
  relations: number;
  itemSources: number;
}

export async function seedItems(db: Db): Promise<ItemSeedResult> {
  // ---- Sources ---------------------------------------------------------------
  await db
    .insert(schema.sources)
    .values(
      ITEM_SOURCES.map((s) => ({
        slug: s.slug,
        title: s.title,
        authorOrOrg: s.authorOrOrg,
        year: s.year ?? null,
        url: s.url ?? null,
        notes: s.notes ?? null,
        sourceType: s.sourceType,
        evidenceTier: s.evidenceTier,
      })),
    )
    .onConflictDoNothing();
  const sourceRows = await db
    .select()
    .from(schema.sources)
    .where(inArray(schema.sources.slug, ITEM_SOURCES.map((s) => s.slug)));
  const sourceIdBySlug = new Map(sourceRows.map((s) => [s.slug, s.id]));

  // ---- Groups (parents first) --------------------------------------------------
  const groupIdBySlug = new Map<string, number>();
  for (let i = 0; i < ITEM_GROUPS.length; i++) {
    const g = ITEM_GROUPS[i];
    await db
      .insert(schema.groups)
      .values({
        domain: "item",
        slug: g.slug,
        name: g.name,
        description: g.description ?? null,
        parentId: g.parent ? groupIdBySlug.get(g.parent)! : null,
        kind: g.kind,
        isBrowse: !!g.browse,
        sortOrder: i,
      })
      .onConflictDoNothing();
    const rows = await db.select().from(schema.groups).where(eq(schema.groups.slug, g.slug));
    const row = rows.find((r) => r.domain === "item")!;
    groupIdBySlug.set(g.slug, row.id);
  }

  // ---- Items, memberships and sources ----------------------------------------------
  const placeholderId = sourceIdBySlug.get(ITEMS_PLACEHOLDER_SOURCE_SLUG)!;
  const itemIdBySlug = new Map<string, number>();
  let memberships = 0;
  let itemSources = 0;

  for (const it of ITEMS) {
    await db
      .insert(schema.items)
      .values({
        slug: it.slug,
        name: it.name,
        tagline: it.tagline,
        overview: it.overview,
        overviewMore: it.overviewMore ?? null,
        safetyNote: it.safetyNote ?? null,
        materialNote: it.materialNote ?? null,
        role: it.role,
        primaryGroupId: groupIdBySlug.get(it.groups[0])!,
        status: "published",
      })
      .onConflictDoNothing();
    const [row] = await db.select().from(schema.items).where(eq(schema.items.slug, it.slug));
    itemIdBySlug.set(it.slug, row.id);

    await db
      .insert(schema.itemGroupMembers)
      .values(it.groups.map((g) => ({ itemId: row.id, groupId: groupIdBySlug.get(g)! })))
      .onConflictDoNothing();
    memberships += it.groups.length;

    const links = [
      { itemId: row.id, sourceId: placeholderId, note: null, locator: null },
      ...(it.sources ?? []).map((s) => ({
        itemId: row.id,
        sourceId: sourceIdBySlug.get(s.slug)!,
        note: s.note ?? null,
        locator: s.locator ?? null,
      })),
    ];
    await db.insert(schema.itemSources).values(links).onConflictDoNothing();
    itemSources += links.length;
  }

  // ---- Relations ----------------------------------------------------------------------
  const rankByFrom = new Map<string, number>();
  const relations = ITEM_RELATIONS.map((r) => {
    const rank = rankByFrom.get(r.from) ?? 0;
    rankByFrom.set(r.from, rank + 1);
    return {
      itemId: itemIdBySlug.get(r.from)!,
      relatedItemId: itemIdBySlug.get(r.to)!,
      kind: r.kind,
      rank,
    };
  });
  if (relations.length) await db.insert(schema.itemRelations).values(relations).onConflictDoNothing();

  return {
    sources: ITEM_SOURCES.length,
    groups: ITEM_GROUPS.length,
    items: ITEMS.length,
    memberships,
    relations: relations.length,
    itemSources,
  };
}