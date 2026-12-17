import { and, eq, inArray } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import { GOAL_SOURCES, GOALS } from "@/data/goals-seed";
import type { GoalEntrySeed, TargetKind } from "@/data/goal-types";

/**
 * Bootstrap import of goals, their entries and the sources behind each claim.
 *
 * Run it AFTER db:seed, db:seed-items and db:seed-activities: entries point at
 * foods, items, activities and groups by slug, and reuse sources created there.
 * Every insert uses ON CONFLICT DO NOTHING, so re-running never overwrites edits.
 */

export interface GoalSeedResult {
  sources: number;
  goals: number;
  entries: number;
  entrySources: number;
}

export async function seedGoals(db: Db): Promise<GoalSeedResult> {
  // ---- Sources created by this seed ---------------------------------------------
  await db
    .insert(schema.sources)
    .values(
      GOAL_SOURCES.map((s) => ({
        slug: s.slug,
        title: s.title,
        authorOrOrg: s.authorOrOrg,
        year: s.year ?? null,
        url: s.url,
        sourceType: s.sourceType,
        evidenceTier: s.evidenceTier,
      })),
    )
    .onConflictDoNothing();

  const neededSlugs = new Set<string>();
  for (const g of GOALS) for (const e of g.entries) for (const s of e.sources) neededSlugs.add(s.slug);
  const sourceRows = await db.select().from(schema.sources).where(inArray(schema.sources.slug, [...neededSlugs]));
  const sourceIdBySlug = new Map(sourceRows.map((s) => [s.slug, s.id]));
  const missing = [...neededSlugs].filter((s) => !sourceIdBySlug.has(s));
  if (missing.length) {
    throw new Error(`Missing sources: ${missing.join(", ")}. Run db:seed-activities (and db:seed-items) first.`);
  }

  // ---- Lookups for targets -----------------------------------------------------------
  const [foods, items, activities, foodGroups, groups] = await Promise.all([
    db.select({ id: schema.foods.id, slug: schema.foods.slug }).from(schema.foods),
    db.select({ id: schema.items.id, slug: schema.items.slug }).from(schema.items),
    db.select({ id: schema.activities.id, slug: schema.activities.slug }).from(schema.activities),
    db.select({ id: schema.foodGroups.id, slug: schema.foodGroups.slug }).from(schema.foodGroups),
    db.select({ id: schema.groups.id, slug: schema.groups.slug, domain: schema.groups.domain }).from(schema.groups),
  ]);
  const idOf = (kind: TargetKind, slug: string): number => {
    const found =
      kind === "food" ? foods.find((x) => x.slug === slug)
      : kind === "item" ? items.find((x) => x.slug === slug)
      : kind === "activity" ? activities.find((x) => x.slug === slug)
      : kind === "food-group" ? foodGroups.find((x) => x.slug === slug)
      : kind === "item-group" ? groups.find((x) => x.slug === slug && x.domain === "item")
      : groups.find((x) => x.slug === slug && x.domain === "activity");
    if (!found) throw new Error(`Goal entry target not found: ${kind} "${slug}". Seed items and activities first.`);
    return found.id;
  };

  const targetColumns = (e: GoalEntrySeed) => {
    const id = idOf(e.target.kind, e.target.slug);
    return {
      foodId: e.target.kind === "food" ? id : null,
      itemId: e.target.kind === "item" ? id : null,
      activityId: e.target.kind === "activity" ? id : null,
      foodGroupId: e.target.kind === "food-group" ? id : null,
      groupId: e.target.kind === "item-group" || e.target.kind === "activity-group" ? id : null,
    };
  };

  // ---- Goals, entries and entry sources -------------------------------------------------
  let entries = 0;
  let entrySources = 0;

  for (const g of GOALS) {
    await db
      .insert(schema.goals)
      .values({
        slug: g.slug,
        name: g.name,
        tagline: g.tagline,
        overview: g.overview,
        overviewMore: g.overviewMore ?? null,
        caution: g.caution ?? null,
        isSensitive: !!g.isSensitive,
        status: g.status,
        sortOrder: g.sortOrder,
      })
      .onConflictDoNothing();
    const [goal] = await db.select().from(schema.goals).where(eq(schema.goals.slug, g.slug));

    for (let i = 0; i < g.entries.length; i++) {
      const e = g.entries[i];
      const cols = targetColumns(e);
      await db
        .insert(schema.goalEntries)
        .values({
          goalId: goal.id,
          ...cols,
          action: e.action,
          labelOverride: e.labelOverride ?? null,
          summary: e.summary,
          tag: e.tag,
          question: e.question ?? null,
          evidenceLevel: e.evidenceLevel,
          impact: e.impact,
          frequencyAmount: e.frequency?.amount ?? null,
          frequencyUnit: e.frequency?.unit ?? null,
          frequencyPeriod: e.frequency?.period ?? null,
          frequencyNote: e.frequency?.note ?? null,
          caution: e.caution ?? null,
          status: "published",
          sortOrder: i,
        })
        .onConflictDoNothing();

      const targetCondition =
        cols.foodId !== null ? eq(schema.goalEntries.foodId, cols.foodId)
        : cols.itemId !== null ? eq(schema.goalEntries.itemId, cols.itemId)
        : cols.activityId !== null ? eq(schema.goalEntries.activityId, cols.activityId)
        : cols.foodGroupId !== null ? eq(schema.goalEntries.foodGroupId, cols.foodGroupId)
        : eq(schema.goalEntries.groupId, cols.groupId!);
      const [entry] = await db
        .select()
        .from(schema.goalEntries)
        .where(and(eq(schema.goalEntries.goalId, goal.id), targetCondition));
      entries++;

      await db
        .insert(schema.goalEntrySources)
        .values(
          e.sources.map((s) => ({
            entryId: entry.id,
            sourceId: sourceIdBySlug.get(s.slug)!,
            stance: s.stance ?? "supports",
            note: s.note,
            locator: s.locator ?? null,
          })),
        )
        .onConflictDoNothing();
      entrySources += e.sources.length;
    }
  }

  return { sources: GOAL_SOURCES.length, goals: GOALS.length, entries, entrySources };
}