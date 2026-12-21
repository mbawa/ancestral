import { and, eq, inArray } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import { DIET_RELATIONS, DIET_SOURCES, DIETS } from "@/data/diets-seed";
import type { DietEntrySeed } from "@/data/diet-types";

/**
 * Bootstrap import of diets, their entries, findings and sources.
 *
 * Run it AFTER db:seed, db:seed-food-groups, db:seed-items and db:seed-activities:
 * entries point at food groups, foods, items and activities by slug.
 * Every insert is ON CONFLICT DO NOTHING (findings are matched by diet + text),
 * so re-running never overwrites edits made in the database.
 */

export interface DietSeedResult {
  sources: number;
  diets: number;
  entries: number;
  findings: number;
  relations: number;
}

export async function seedDiets(db: Db): Promise<DietSeedResult> {
  // ---- Sources created by this seed -------------------------------------------------
  await db
    .insert(schema.sources)
    .values(
      DIET_SOURCES.map((s) => ({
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
  const sourceRows = await db
    .select()
    .from(schema.sources)
    .where(inArray(schema.sources.slug, DIET_SOURCES.map((s) => s.slug)));
  const sourceId = new Map(sourceRows.map((s) => [s.slug, s.id]));
  const needSource = (slug: string): number => {
    const id = sourceId.get(slug);
    if (!id) throw new Error(`Diet seed: source "${slug}" not found.`);
    return id;
  };

  // ---- Lookups for entry targets ------------------------------------------------------
  const [foods, items, activities, foodGroups, groups] = await Promise.all([
    db.select({ id: schema.foods.id, slug: schema.foods.slug }).from(schema.foods),
    db.select({ id: schema.items.id, slug: schema.items.slug }).from(schema.items),
    db.select({ id: schema.activities.id, slug: schema.activities.slug }).from(schema.activities),
    db.select({ id: schema.foodGroups.id, slug: schema.foodGroups.slug }).from(schema.foodGroups),
    db.select({ id: schema.groups.id, slug: schema.groups.slug, domain: schema.groups.domain }).from(schema.groups),
  ]);
  const targetColumns = (e: DietEntrySeed) => {
    const { kind, slug } = e.target;
    const found =
      kind === "food" ? foods.find((x) => x.slug === slug)
      : kind === "item" ? items.find((x) => x.slug === slug)
      : kind === "activity" ? activities.find((x) => x.slug === slug)
      : kind === "food-group" ? foodGroups.find((x) => x.slug === slug)
      : kind === "item-group" ? groups.find((x) => x.slug === slug && x.domain === "item")
      : groups.find((x) => x.slug === slug && x.domain === "activity");
    if (!found) throw new Error(`Diet entry target not found: ${kind} "${slug}". Seed food groups, items and activities first.`);
    return {
      foodId: kind === "food" ? found.id : null,
      foodGroupId: kind === "food-group" ? found.id : null,
      itemId: kind === "item" ? found.id : null,
      activityId: kind === "activity" ? found.id : null,
      groupId: kind === "item-group" || kind === "activity-group" ? found.id : null,
    };
  };

  let entryCount = 0;
  let findingCount = 0;
  const dietIdBySlug = new Map<string, number>();

  for (const d of DIETS) {
    await db
      .insert(schema.diets)
      .values({
        slug: d.slug,
        name: d.name,
        tagline: d.tagline,
        overview: d.overview,
        overviewMore: d.overviewMore ?? null,
        origin: d.origin,
        fit: d.fit,
        fitNote: d.fitNote,
        caution: d.caution,
        status: d.status,
        sortOrder: d.sortOrder,
      })
      .onConflictDoNothing();
    const [diet] = await db.select().from(schema.diets).where(eq(schema.diets.slug, d.slug));
    dietIdBySlug.set(d.slug, diet.id);

    await db
      .insert(schema.dietSources)
      .values(d.sources.map((s) => ({ dietId: diet.id, sourceId: needSource(s.slug), role: s.role ?? "defines", note: s.note })))
      .onConflictDoNothing();

    // ---- Entries --------------------------------------------------------------------
    for (let i = 0; i < d.entries.length; i++) {
      const e = d.entries[i];
      const cols = targetColumns(e);
      await db
        .insert(schema.dietEntries)
        .values({
          dietId: diet.id,
          ...cols,
          level: e.level,
          prep: e.prep ?? [],
          note: e.note ?? null,
          status: "published",
          sortOrder: i,
        })
        .onConflictDoNothing();
      const targetCondition =
        cols.foodId !== null ? eq(schema.dietEntries.foodId, cols.foodId)
        : cols.foodGroupId !== null ? eq(schema.dietEntries.foodGroupId, cols.foodGroupId)
        : cols.itemId !== null ? eq(schema.dietEntries.itemId, cols.itemId)
        : cols.activityId !== null ? eq(schema.dietEntries.activityId, cols.activityId)
        : eq(schema.dietEntries.groupId, cols.groupId!);
      const [entry] = await db
        .select()
        .from(schema.dietEntries)
        .where(and(eq(schema.dietEntries.dietId, diet.id), targetCondition));
      await db
        .insert(schema.dietEntrySources)
        .values(
          e.sources.map((s) => ({
            entryId: entry.id,
            sourceId: needSource(s.slug),
            role: s.role ?? "defines",
            note: s.note,
            locator: s.locator ?? null,
          })),
        )
        .onConflictDoNothing();
      entryCount++;
    }

    // ---- Findings (matched by diet + text, since they have no natural key) ----------------
    const existing = await db.select().from(schema.dietFindings).where(eq(schema.dietFindings.dietId, diet.id));
    for (let i = 0; i < d.findings.length; i++) {
      const f = d.findings[i];
      let row = existing.find((x) => x.text === f.text);
      if (!row) {
        [row] = await db
          .insert(schema.dietFindings)
          .values({ dietId: diet.id, kind: f.kind, basis: f.basis, text: f.text, status: "published", sortOrder: i })
          .returning();
      }
      if (f.sources?.length) {
        await db
          .insert(schema.dietFindingSources)
          .values(f.sources.map((s) => ({ findingId: row!.id, sourceId: needSource(s.slug), note: s.note, locator: s.locator ?? null })))
          .onConflictDoNothing();
      }
      findingCount++;
    }
  }

  // ---- Relations ----------------------------------------------------------------------------
  const rankByFrom = new Map<string, number>();
  const relations = DIET_RELATIONS.map((r) => {
    const rank = rankByFrom.get(r.from) ?? 0;
    rankByFrom.set(r.from, rank + 1);
    return { dietId: dietIdBySlug.get(r.from)!, relatedDietId: dietIdBySlug.get(r.to)!, kind: r.kind, note: r.note, rank };
  });
  if (relations.length) await db.insert(schema.dietRelations).values(relations).onConflictDoNothing();

  return {
    sources: DIET_SOURCES.length,
    diets: DIETS.length,
    entries: entryCount,
    findings: findingCount,
    relations: relations.length,
  };
}