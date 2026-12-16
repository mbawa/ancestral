import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { loadActivityCatalog, type ActivityCatalog } from "@/db/activity-queries";
import type { Activity, ActivityGroup } from "@/data/activity-types";
import type { ItemRelationKind } from "@/data/item-types";

/**
 * Data-access layer for activities. The catalogue is read once and cached with the
 * same "catalog" tag as foods and items, so `revalidateTag("catalog", "max")`
 * refreshes everything.
 */
async function getActivityCatalog(): Promise<ActivityCatalog> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");
  return loadActivityCatalog(db);
}

export async function getAllActivities(): Promise<Activity[]> {
  return (await getActivityCatalog()).activities;
}

export async function getActivityBySlug(slug: string): Promise<Activity | undefined> {
  return (await getActivityCatalog()).activities.find((a) => a.slug === slug);
}

export async function getActivityGroups(): Promise<ActivityGroup[]> {
  return (await getActivityCatalog()).groups;
}

export async function getBrowseGroups(): Promise<ActivityGroup[]> {
  return (await getActivityGroups()).filter((g) => g.isBrowse);
}

export async function getGroup(id: number): Promise<ActivityGroup | undefined> {
  return (await getActivityGroups()).find((g) => g.id === id);
}

export async function getGroupBySlug(slug: string): Promise<ActivityGroup | undefined> {
  return (await getActivityGroups()).find((g) => g.slug === slug);
}

/** The group's ancestors from the top (for breadcrumbs), excluding the group itself. */
export async function getGroupAncestors(group: ActivityGroup): Promise<ActivityGroup[]> {
  const groups = await getActivityGroups();
  const byId = new Map(groups.map((g) => [g.id, g]));
  const out: ActivityGroup[] = [];
  let parent = group.parentId ? byId.get(group.parentId) : undefined;
  while (parent) {
    out.unshift(parent);
    parent = parent.parentId ? byId.get(parent.parentId) : undefined;
  }
  return out;
}

/** The group and every group below it. */
export async function getGroupAndDescendantIds(group: ActivityGroup): Promise<Set<number>> {
  const groups = await getActivityGroups();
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

/** Activities in a group or any group below it. */
export async function getActivitiesInGroup(group: ActivityGroup): Promise<Activity[]> {
  const ids = await getGroupAndDescendantIds(group);
  return (await getAllActivities()).filter((a) => a.groupIds.some((id) => ids.has(id)));
}

export async function getChildGroups(group: ActivityGroup): Promise<ActivityGroup[]> {
  return (await getActivityGroups()).filter((g) => g.parentId === group.id);
}

export async function getRelatedActivities(activity: Activity, kinds: ItemRelationKind[]): Promise<Activity[]> {
  const all = await getAllActivities();
  const byId = new Map(all.map((a) => [a.id, a]));
  return activity.related
    .filter((r) => kinds.includes(r.kind))
    .map((r) => byId.get(r.activityId))
    .filter((a): a is Activity => !!a);
}

/** Same primary group, excluding the activity itself and its related activities. */
export async function getMoreFromGroup(activity: Activity): Promise<Activity[]> {
  const exclude = new Set([activity.id, ...activity.related.map((r) => r.activityId)]);
  return (await getAllActivities()).filter((a) => a.primaryGroupId === activity.primaryGroupId && !exclude.has(a.id));
}