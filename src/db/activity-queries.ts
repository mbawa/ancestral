import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import type { Activity, ActivityGroup, ActivityRole, ActivitySource } from "@/data/activity-types";
import type { GroupKind, ItemRelationKind } from "@/data/item-types";

export interface ActivityCatalog {
  activities: Activity[];
  groups: ActivityGroup[];
}

/**
 * Loads everything the activity pages need (published activities only) and
 * assembles the UI shapes. Plain, serialisable output with no Next.js dependency,
 * so it can be cached by the data layer and also run by scripts.
 */
export async function loadActivityCatalog(db: Db): Promise<ActivityCatalog> {
  const [groupRows, activityRows, memberRows, relationRows, sourceRows] = await Promise.all([
    db
      .select()
      .from(schema.groups)
      .where(eq(schema.groups.domain, "activity"))
      .orderBy(asc(schema.groups.sortOrder), asc(schema.groups.id)),
    db.select().from(schema.activities).where(eq(schema.activities.status, "published")).orderBy(asc(schema.activities.id)),
    db.select().from(schema.activityGroupMembers),
    db
      .select()
      .from(schema.activityRelations)
      .orderBy(asc(schema.activityRelations.activityId), asc(schema.activityRelations.rank)),
    db
      .select({ link: schema.activitySources, source: schema.sources })
      .from(schema.activitySources)
      .innerJoin(schema.sources, eq(schema.sources.id, schema.activitySources.sourceId))
      .orderBy(asc(schema.sources.evidenceTier), asc(schema.sources.id)),
  ]);

  const groups: ActivityGroup[] = groupRows.map((g) => ({
    id: g.id,
    slug: g.slug,
    name: g.name,
    ...(g.description ? { description: g.description } : {}),
    parentId: g.parentId,
    kind: g.kind as GroupKind,
    isBrowse: g.isBrowse,
    sortOrder: g.sortOrder,
  }));

  const publishedIds = new Set(activityRows.map((a) => a.id));

  const groupIdsByActivity = new Map<number, number[]>();
  for (const m of memberRows) {
    const list = groupIdsByActivity.get(m.activityId) ?? [];
    list.push(m.groupId);
    groupIdsByActivity.set(m.activityId, list);
  }

  const relatedByActivity = new Map<number, Activity["related"]>();
  for (const r of relationRows) {
    if (!publishedIds.has(r.relatedActivityId)) continue;
    const list = relatedByActivity.get(r.activityId) ?? [];
    list.push({ activityId: r.relatedActivityId, kind: r.kind as ItemRelationKind });
    relatedByActivity.set(r.activityId, list);
  }

  const sourcesByActivity = new Map<number, ActivitySource[]>();
  for (const { link, source } of sourceRows) {
    const list = sourcesByActivity.get(link.activityId) ?? [];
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
    sourcesByActivity.set(link.activityId, list);
  }

  const activities: Activity[] = activityRows.map((a) => ({
    id: a.id,
    slug: a.slug,
    name: a.name,
    ...(a.tagline ? { tagline: a.tagline } : {}),
    overview: a.overview,
    ...(a.overviewMore ? { overviewMore: a.overviewMore } : {}),
    ...(a.safetyNote ? { safetyNote: a.safetyNote } : {}),
    ...(a.howToStart ? { howToStart: a.howToStart } : {}),
    ...(a.role ? { role: a.role as ActivityRole } : {}),
    primaryGroupId: a.primaryGroupId,
    groupIds: groupIdsByActivity.get(a.id) ?? [a.primaryGroupId],
    related: relatedByActivity.get(a.id) ?? [],
    sources: sourcesByActivity.get(a.id) ?? [],
  }));

  return { activities, groups };
}