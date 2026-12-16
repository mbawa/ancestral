import { eq, inArray } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import {
  ACTIVITIES,
  ACTIVITIES_PLACEHOLDER_SOURCE_SLUG,
  ACTIVITY_GROUPS,
  ACTIVITY_RELATIONS,
  ACTIVITY_SOURCES,
} from "@/data/activities-seed";

/**
 * Bootstrap import of the activity groups, activities, relations and sources.
 *
 * Same rules as the food and item seeds: every insert uses ON CONFLICT DO NOTHING,
 * so running it again never overwrites edits made in the database, and every step
 * is idempotent (the Neon HTTP driver has no transactions, so a failed run is
 * simply re-run).
 */

export interface ActivitySeedResult {
  sources: number;
  groups: number;
  activities: number;
  memberships: number;
  relations: number;
  activitySources: number;
}

export async function seedActivities(db: Db): Promise<ActivitySeedResult> {
  // ---- Sources ---------------------------------------------------------------
  await db
    .insert(schema.sources)
    .values(
      ACTIVITY_SOURCES.map((s) => ({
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
    .where(inArray(schema.sources.slug, ACTIVITY_SOURCES.map((s) => s.slug)));
  const sourceIdBySlug = new Map(sourceRows.map((s) => [s.slug, s.id]));

  // ---- Groups (parents first) --------------------------------------------------
  const groupIdBySlug = new Map<string, number>();
  for (let i = 0; i < ACTIVITY_GROUPS.length; i++) {
    const g = ACTIVITY_GROUPS[i];
    await db
      .insert(schema.groups)
      .values({
        domain: "activity",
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
    const row = rows.find((r) => r.domain === "activity")!;
    groupIdBySlug.set(g.slug, row.id);
  }

  // ---- Activities, memberships and sources -------------------------------------------
  const placeholderId = sourceIdBySlug.get(ACTIVITIES_PLACEHOLDER_SOURCE_SLUG)!;
  const activityIdBySlug = new Map<string, number>();
  let memberships = 0;
  let activitySources = 0;

  for (const a of ACTIVITIES) {
    await db
      .insert(schema.activities)
      .values({
        slug: a.slug,
        name: a.name,
        tagline: a.tagline,
        overview: a.overview,
        overviewMore: a.overviewMore ?? null,
        safetyNote: a.safetyNote ?? null,
        howToStart: a.howToStart ?? null,
        role: a.role,
        primaryGroupId: groupIdBySlug.get(a.groups[0])!,
        status: "published",
      })
      .onConflictDoNothing();
    const [row] = await db.select().from(schema.activities).where(eq(schema.activities.slug, a.slug));
    activityIdBySlug.set(a.slug, row.id);

    await db
      .insert(schema.activityGroupMembers)
      .values(a.groups.map((g) => ({ activityId: row.id, groupId: groupIdBySlug.get(g)! })))
      .onConflictDoNothing();
    memberships += a.groups.length;

    const links = [
      { activityId: row.id, sourceId: placeholderId, note: null, locator: null },
      ...(a.sources ?? []).map((s) => ({
        activityId: row.id,
        sourceId: sourceIdBySlug.get(s.slug)!,
        note: s.note ?? null,
        locator: s.locator ?? null,
      })),
    ];
    await db.insert(schema.activitySources).values(links).onConflictDoNothing();
    activitySources += links.length;
  }

  // ---- Relations ----------------------------------------------------------------------
  const rankByFrom = new Map<string, number>();
  const relations = ACTIVITY_RELATIONS.map((r) => {
    const rank = rankByFrom.get(r.from) ?? 0;
    rankByFrom.set(r.from, rank + 1);
    return {
      activityId: activityIdBySlug.get(r.from)!,
      relatedActivityId: activityIdBySlug.get(r.to)!,
      kind: r.kind,
      rank,
    };
  });
  if (relations.length) await db.insert(schema.activityRelations).values(relations).onConflictDoNothing();

  return {
    sources: ACTIVITY_SOURCES.length,
    groups: ACTIVITY_GROUPS.length,
    activities: ACTIVITIES.length,
    memberships,
    relations: relations.length,
    activitySources,
  };
}