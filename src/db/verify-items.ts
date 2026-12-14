import * as schema from "./schema";
import type { Db } from "./queries";

/**
 * Structural rules for items, groups and goals that the database cannot express
 * as constraints (they span tables). Returns the number of checks and the failures.
 */
export async function verifyItems(db: Db): Promise<{ checks: number; failures: string[] }> {
  const failures: string[] = [];
  let checks = 0;
  const expect = (ok: boolean, message: string) => {
    checks++;
    if (!ok) failures.push(message);
  };

  const [groups, items, members, itemSourceRows, relations] = await Promise.all([
    db.select().from(schema.groups),
    db.select().from(schema.items),
    db.select().from(schema.itemGroupMembers),
    db.select().from(schema.itemSources),
    db.select().from(schema.itemRelations),
  ]);
  const groupById = new Map(groups.map((g) => [g.id, g]));
  const itemById = new Map(items.map((i) => [i.id, i]));

  // ---- Groups ------------------------------------------------------------------------
  for (const g of groups) {
    if (g.parentId === null) continue;
    const parent = groupById.get(g.parentId);
    expect(!!parent, `group ${g.domain}/${g.slug}: parent ${g.parentId} not found`);
    if (parent) expect(parent.domain === g.domain, `group ${g.domain}/${g.slug}: parent is in another domain`);
  }

  // ---- Items ---------------------------------------------------------------------------
  for (const i of items) {
    const primary = groupById.get(i.primaryGroupId);
    expect(!!primary && primary.domain === "item", `item ${i.slug}: primary group must be an item-domain group`);
    expect(!!primary && primary.isBrowse, `item ${i.slug}: primary group must be a browse group`);

    const memberGroupIds = members.filter((m) => m.itemId === i.id).map((m) => m.groupId);
    expect(memberGroupIds.includes(i.primaryGroupId), `item ${i.slug}: primary group is not in its memberships`);
    for (const gid of memberGroupIds) {
      expect(groupById.get(gid)?.domain === "item", `item ${i.slug}: member group ${gid} is not an item-domain group`);
    }

    if (i.status === "published") {
      const n = itemSourceRows.filter((s) => s.itemId === i.id).length;
      expect(n >= 1, `item ${i.slug}: published but has no source (attach at least the pending placeholder)`);
    }
  }

  for (const r of relations) {
    const related = itemById.get(r.relatedItemId);
    expect(!!related, `item relation ${r.itemId} -> ${r.relatedItemId}: target missing`);
    if (r.kind === "alternative" && related) {
      const from = itemById.get(r.itemId);
      if (from?.status === "published") {
        expect(related.status === "published", `item ${from.slug}: alternative ${related.slug} is not published`);
      }
    }
  }

  // ---- Goals -------------------------------------------------------------------------------
  const [entries, entrySources, foods, activities] = await Promise.all([
    db.select().from(schema.goalEntries),
    db.select().from(schema.goalEntrySources),
    db.select().from(schema.foods),
    db.select().from(schema.activities),
  ]);
  const foodById = new Map(foods.map((f) => [f.id, f]));
  const activityById = new Map(activities.map((a) => [a.id, a]));

  for (const e of entries) {
    const at = `goal entry ${e.id}`;
    if (e.groupId !== null) {
      const g = groupById.get(e.groupId);
      expect(!!g, `${at}: group ${e.groupId} not found`);
    }
    if (e.status !== "published") continue;

    const supporting = entrySources.filter((s) => s.entryId === e.id && s.stance === "supports").length;
    expect(supporting >= 1, `${at}: published but has no supporting source`);

    if (e.foodId !== null) expect(foodById.get(e.foodId)?.status === "published", `${at}: target food is not published`);
    if (e.itemId !== null) expect(itemById.get(e.itemId)?.status === "published", `${at}: target item is not published`);
    if (e.activityId !== null) {
      expect(activityById.get(e.activityId)?.status === "published", `${at}: target activity is not published`);
    }
  }

  return { checks, failures };
}