import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import type { DietFit, DietLevel, FindingBasis, FindingKind, PrepTag } from "@/data/diet-types";
import { AVOID_LEVELS, EAT_LEVELS } from "@/data/diet-types";
import type { TargetKind } from "@/data/goal-types";
import type { Diet, DietEntryView, DietFindingView, DietMemberLink, DietSourceView } from "@/data/diet-view-types";

export interface DietCatalog {
  diets: Diet[];
}

const LEVEL_ORDER: DietLevel[] = ["staple", "regular", "occasional", "excluded", "limited"];

type SourceRow = typeof schema.sources.$inferSelect;
function sourceView(s: SourceRow, role: string, note: string | null): DietSourceView {
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    ...(s.authorOrOrg ? { authorOrOrg: s.authorOrOrg } : {}),
    ...(s.year !== null ? { year: s.year } : {}),
    ...(s.url ? { url: s.url } : {}),
    sourceType: s.sourceType,
    tier: s.evidenceTier,
    role,
    ...(note ? { note } : {}),
  };
}

/**
 * Loads published diets with entries (targets resolved), findings, sources and related diets.
 * Plain, serialisable output with no Next.js dependency, so it can be cached and run by scripts.
 */
export async function loadDietCatalog(db: Db): Promise<DietCatalog> {
  const [
    dietRows, entryRows, entrySrc, dietSrc, findingRows, findingSrc, relationRows,
    foods, items, activities, foodGroups, groups, foodMembers, sourceRows,
  ] = await Promise.all([
    db.select().from(schema.diets).where(eq(schema.diets.status, "published")).orderBy(asc(schema.diets.sortOrder), asc(schema.diets.id)),
    db.select().from(schema.dietEntries).where(eq(schema.dietEntries.status, "published")).orderBy(asc(schema.dietEntries.sortOrder), asc(schema.dietEntries.id)),
    db.select().from(schema.dietEntrySources),
    db.select().from(schema.dietSources),
    db.select().from(schema.dietFindings).where(eq(schema.dietFindings.status, "published")).orderBy(asc(schema.dietFindings.sortOrder), asc(schema.dietFindings.id)),
    db.select().from(schema.dietFindingSources),
    db.select().from(schema.dietRelations).orderBy(asc(schema.dietRelations.dietId), asc(schema.dietRelations.rank)),
    db.select().from(schema.foods).where(eq(schema.foods.status, "published")),
    db.select().from(schema.items).where(eq(schema.items.status, "published")),
    db.select().from(schema.activities).where(eq(schema.activities.status, "published")),
    db.select().from(schema.foodGroups),
    db.select().from(schema.groups),
    db.select().from(schema.foodGroupMembers),
    db.select().from(schema.sources),
  ]);

  const sourceById = new Map(sourceRows.map((s) => [s.id, s]));
  const foodById = new Map(foods.map((x) => [x.id, x]));
  const itemById = new Map(items.map((x) => [x.id, x]));
  const activityById = new Map(activities.map((x) => [x.id, x]));
  const foodGroupById = new Map(foodGroups.map((x) => [x.id, x]));
  const groupById = new Map(groups.map((x) => [x.id, x]));
  const dietById = new Map(dietRows.map((d) => [d.id, d]));

  const foodGroupDescendants = (rootId: number): Set<number> => {
    const ids = new Set<number>([rootId]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const g of foodGroups) {
        if (g.parentId !== null && ids.has(g.parentId) && !ids.has(g.id)) {
          ids.add(g.id);
          grew = true;
        }
      }
    }
    return ids;
  };

  const diets: Diet[] = dietRows.map((d) => {
    const rows = entryRows.filter((e) => e.dietId === d.id);
    const ownFoodIds = new Set(rows.filter((e) => e.foodId !== null).map((e) => e.foodId!));

    const entries: DietEntryView[] = [];
    for (const e of rows) {
      let targetKind: TargetKind;
      let targetName: string;
      let targetSlug: string;
      let href: string;
      let members: DietMemberLink[] | undefined;

      if (e.foodId !== null) {
        const t = foodById.get(e.foodId);
        if (!t) continue;
        targetKind = "food"; targetName = t.name; targetSlug = t.slug; href = `/foods/${t.slug}`;
      } else if (e.foodGroupId !== null) {
        const t = foodGroupById.get(e.foodGroupId);
        if (!t) continue;
        targetKind = "food-group"; targetName = t.name; targetSlug = t.slug; href = `/foods/category/${t.slug}`;
        const ids = foodGroupDescendants(t.id);
        const memberFoodIds = new Set(foodMembers.filter((m) => ids.has(m.groupId)).map((m) => m.foodId));
        const list = [...memberFoodIds]
          .filter((id) => !ownFoodIds.has(id))
          .map((id) => foodById.get(id))
          .filter((f): f is NonNullable<typeof f> => !!f)
          .map((f) => ({ name: f.name, href: `/foods/${f.slug}` }));
        if (list.length) members = list;
      } else if (e.itemId !== null) {
        const t = itemById.get(e.itemId);
        if (!t) continue;
        targetKind = "item"; targetName = t.name; targetSlug = t.slug; href = `/items/${t.slug}`;
      } else if (e.activityId !== null) {
        const t = activityById.get(e.activityId);
        if (!t) continue;
        targetKind = "activity"; targetName = t.name; targetSlug = t.slug; href = `/activities/${t.slug}`;
      } else {
        const t = groupById.get(e.groupId!);
        if (!t) continue;
        const isItem = t.domain === "item";
        targetKind = isItem ? "item-group" : "activity-group";
        targetName = t.name; targetSlug = t.slug;
        href = `/${isItem ? "items" : "activities"}/category/${t.slug}`;
      }

      const level = e.level as DietLevel;
      const isFoodTarget = targetKind === "food" || targetKind === "food-group";
      const section: DietEntryView["section"] = !isFoodTarget ? "habits" : EAT_LEVELS.includes(level) ? "eat" : AVOID_LEVELS.includes(level) ? "avoid" : "eat";
      const sources = entrySrc
        .filter((s) => s.entryId === e.id)
        .map((s) => ({ row: sourceById.get(s.sourceId), s }))
        .filter((x): x is { row: SourceRow; s: typeof entrySrc[number] } => !!x.row)
        .map(({ row, s }) => sourceView(row, s.role, s.note));

      entries.push({
        id: e.id,
        level,
        section,
        targetKind,
        targetName,
        targetSlug,
        href,
        prep: e.prep as PrepTag[],
        ...(e.note ? { note: e.note } : {}),
        ...(members ? { members } : {}),
        sources,
      });
    }
    entries.sort((a, b) => LEVEL_ORDER.indexOf(a.level) - LEVEL_ORDER.indexOf(b.level));

    const findings: DietFindingView[] = findingRows
      .filter((f) => f.dietId === d.id)
      .map((f) => ({
        id: f.id,
        kind: f.kind as FindingKind,
        basis: f.basis as FindingBasis,
        text: f.text,
        sources: findingSrc
          .filter((s) => s.findingId === f.id)
          .map((s) => ({ row: sourceById.get(s.sourceId), s }))
          .filter((x): x is { row: SourceRow; s: typeof findingSrc[number] } => !!x.row)
          .map(({ row, s }) => sourceView(row, "evidence", s.note)),
      }));

    const sources = dietSrc
      .filter((s) => s.dietId === d.id)
      .map((s) => ({ row: sourceById.get(s.sourceId), s }))
      .filter((x): x is { row: SourceRow; s: typeof dietSrc[number] } => !!x.row)
      .map(({ row, s }) => sourceView(row, s.role, s.note));

    const related = relationRows
      .filter((r) => r.dietId === d.id)
      .map((r) => ({ r, other: dietById.get(r.relatedDietId) }))
      .filter((x): x is { r: typeof relationRows[number]; other: NonNullable<typeof x.other> } => !!x.other)
      .map(({ r, other }) => ({ slug: other.slug, name: other.name, kind: r.kind, ...(r.note ? { note: r.note } : {}) }));

    return {
      id: d.id,
      slug: d.slug,
      name: d.name,
      ...(d.tagline ? { tagline: d.tagline } : {}),
      overview: d.overview,
      ...(d.overviewMore ? { overviewMore: d.overviewMore } : {}),
      ...(d.origin ? { origin: d.origin } : {}),
      fit: d.fit as DietFit,
      ...(d.fitNote ? { fitNote: d.fitNote } : {}),
      ...(d.caution ? { caution: d.caution } : {}),
      entries,
      findings,
      sources,
      related,
    };
  });

  return { diets };
}