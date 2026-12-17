import { asc, eq } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import {
  ACTION_WORD,
  HELPING_ACTIONS,
  type EvidenceLevel,
  type Goal,
  type GoalAction,
  type GoalEntryView,
  type GoalMemberLink,
  type GoalSource,
  type Impact,
  type SourceStance,
  type TargetKind,
} from "@/data/goal-types";

export interface GoalCatalog {
  goals: Goal[];
}

const IMPACT_RANK: Record<Impact, number> = { high: 0, medium: 1, low: 2 };

/** "7 hours a day", "once a day", "150 minutes a week". */
export function formatFrequency(amount: number, unit: string, period: string): string {
  const per = `a ${period}`;
  if (unit === "times") return amount === 1 ? `once ${per}` : `${amount} times ${per}`;
  const noun = amount === 1 ? unit.replace(/s$/, "") : unit;
  return `${amount} ${noun} ${per}`;
}

/**
 * Loads published goals with their published entries, resolves each entry's target
 * (name, page, members of a group target) and sources. Plain output, no Next.js
 * dependency, so it can be cached by the data layer and run by scripts.
 *
 * Precedence: a specific entry beats a group entry, so members that have their
 * own entry in the same goal are left out of a group entry's member list.
 */
export async function loadGoalCatalog(db: Db): Promise<GoalCatalog> {
  const [goalRows, entryRows, entrySourceRows, foods, items, activities, foodGroups, groups, foodMembers, itemMembers, activityMembers] =
    await Promise.all([
      db.select().from(schema.goals).where(eq(schema.goals.status, "published")).orderBy(asc(schema.goals.sortOrder), asc(schema.goals.id)),
      db.select().from(schema.goalEntries).where(eq(schema.goalEntries.status, "published")).orderBy(asc(schema.goalEntries.sortOrder), asc(schema.goalEntries.id)),
      db
        .select({ link: schema.goalEntrySources, source: schema.sources })
        .from(schema.goalEntrySources)
        .innerJoin(schema.sources, eq(schema.sources.id, schema.goalEntrySources.sourceId))
        .orderBy(asc(schema.sources.evidenceTier), asc(schema.sources.id)),
      db.select().from(schema.foods).where(eq(schema.foods.status, "published")),
      db.select().from(schema.items).where(eq(schema.items.status, "published")),
      db.select().from(schema.activities).where(eq(schema.activities.status, "published")),
      db.select().from(schema.foodGroups),
      db.select().from(schema.groups),
      db.select().from(schema.foodGroupMembers),
      db.select().from(schema.itemGroupMembers),
      db.select().from(schema.activityGroupMembers),
    ]);

  const foodById = new Map(foods.map((x) => [x.id, x]));
  const itemById = new Map(items.map((x) => [x.id, x]));
  const activityById = new Map(activities.map((x) => [x.id, x]));
  const foodGroupById = new Map(foodGroups.map((x) => [x.id, x]));
  const groupById = new Map(groups.map((x) => [x.id, x]));

  const descendants = (rootId: number, parentOf: (id: number) => number | null, allIds: number[]): Set<number> => {
    const ids = new Set<number>([rootId]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const id of allIds) {
        const p = parentOf(id);
        if (p !== null && ids.has(p) && !ids.has(id)) {
          ids.add(id);
          grew = true;
        }
      }
    }
    return ids;
  };

  const sourcesByEntry = new Map<number, GoalSource[]>();
  for (const { link, source } of entrySourceRows) {
    const list = sourcesByEntry.get(link.entryId) ?? [];
    list.push({
      id: source.id,
      slug: source.slug,
      title: source.title,
      ...(source.authorOrOrg ? { authorOrOrg: source.authorOrOrg } : {}),
      ...(source.year !== null ? { year: source.year } : {}),
      ...(source.url ? { url: source.url } : {}),
      sourceType: source.sourceType,
      tier: source.evidenceTier,
      stance: link.stance as SourceStance,
      ...(link.note ? { note: link.note } : {}),
      ...(link.locator ? { locator: link.locator } : {}),
    });
    sourcesByEntry.set(link.entryId, list);
  }

  const goals: Goal[] = goalRows.map((g) => {
    const rows = entryRows.filter((e) => e.goalId === g.id);
    const ownItemIds = new Set(rows.filter((e) => e.itemId !== null).map((e) => e.itemId!));
    const ownActivityIds = new Set(rows.filter((e) => e.activityId !== null).map((e) => e.activityId!));
    const ownFoodIds = new Set(rows.filter((e) => e.foodId !== null).map((e) => e.foodId!));

    const views: GoalEntryView[] = [];
    for (const e of rows) {
      let targetKind: TargetKind;
      let targetName: string;
      let targetSlug: string;
      let href: string | null = null;
      let members: GoalMemberLink[] | undefined;

      if (e.foodId !== null) {
        const t = foodById.get(e.foodId);
        if (!t) continue;
        targetKind = "food"; targetName = t.name; targetSlug = t.slug; href = `/foods/${t.slug}`;
      } else if (e.itemId !== null) {
        const t = itemById.get(e.itemId);
        if (!t) continue;
        targetKind = "item"; targetName = t.name; targetSlug = t.slug; href = `/items/${t.slug}`;
      } else if (e.activityId !== null) {
        const t = activityById.get(e.activityId);
        if (!t) continue;
        targetKind = "activity"; targetName = t.name; targetSlug = t.slug; href = `/activities/${t.slug}`;
      } else if (e.foodGroupId !== null) {
        const t = foodGroupById.get(e.foodGroupId);
        if (!t) continue;
        targetKind = "food-group"; targetName = t.name; targetSlug = t.slug; href = null;
        const ids = descendants(t.id, (id) => foodGroupById.get(id)?.parentId ?? null, foodGroups.map((x) => x.id));
        const memberFoodIds = new Set(foodMembers.filter((m) => ids.has(m.groupId)).map((m) => m.foodId));
        members = [...memberFoodIds]
          .filter((id) => !ownFoodIds.has(id))
          .map((id) => foodById.get(id))
          .filter((f): f is NonNullable<typeof f> => !!f)
          .map((f) => ({ name: f.name, href: `/foods/${f.slug}` }));
      } else {
        const t = groupById.get(e.groupId!);
        if (!t) continue;
        const isItem = t.domain === "item";
        targetKind = isItem ? "item-group" : "activity-group";
        targetName = t.name;
        targetSlug = t.slug;
        href = `/${isItem ? "items" : "activities"}/category/${t.slug}`;
        const ids = descendants(t.id, (id) => groupById.get(id)?.parentId ?? null, groups.filter((x) => x.domain === t.domain).map((x) => x.id));
        if (isItem) {
          const memberIds = new Set(itemMembers.filter((m) => ids.has(m.groupId)).map((m) => m.itemId));
          members = [...memberIds]
            .filter((id) => !ownItemIds.has(id))
            .map((id) => itemById.get(id))
            .filter((i): i is NonNullable<typeof i> => !!i)
            .map((i) => ({ name: i.name, href: `/items/${i.slug}` }));
        } else {
          const memberIds = new Set(activityMembers.filter((m) => ids.has(m.groupId)).map((m) => m.activityId));
          members = [...memberIds]
            .filter((id) => !ownActivityIds.has(id))
            .map((id) => activityById.get(id))
            .filter((a): a is NonNullable<typeof a> => !!a)
            .map((a) => ({ name: a.name, href: `/activities/${a.slug}` }));
        }
      }

      const action = e.action as GoalAction;
      views.push({
        id: e.id,
        action,
        helps: HELPING_ACTIONS.includes(action),
        actionWord: ACTION_WORD[action],
        title: e.labelOverride ?? targetName,
        targetKind,
        targetName,
        targetSlug,
        href,
        ...(e.tag ? { tag: e.tag } : {}),
        ...(e.question ? { question: e.question } : {}),
        summary: e.summary,
        evidenceLevel: e.evidenceLevel as EvidenceLevel,
        impact: e.impact as Impact,
        ...(e.frequencyAmount !== null && e.frequencyUnit && e.frequencyPeriod
          ? { frequency: formatFrequency(e.frequencyAmount, e.frequencyUnit, e.frequencyPeriod) }
          : {}),
        ...(e.frequencyNote ? { frequencyNote: e.frequencyNote } : {}),
        ...(e.caution ? { caution: e.caution } : {}),
        sources: sourcesByEntry.get(e.id) ?? [],
        ...(members ? { members } : {}),
      });
    }

    views.sort((a, b) => IMPACT_RANK[a.impact] - IMPACT_RANK[b.impact]);

    return {
      id: g.id,
      slug: g.slug,
      name: g.name,
      ...(g.tagline ? { tagline: g.tagline } : {}),
      overview: g.overview,
      ...(g.overviewMore ? { overviewMore: g.overviewMore } : {}),
      ...(g.caution ? { caution: g.caution } : {}),
      ...(g.heroImageAlt ? { heroImageAlt: g.heroImageAlt } : {}),
      ...(g.heroImageCredit ? { heroImageCredit: g.heroImageCredit } : {}),
      isSensitive: g.isSensitive,
      entries: views,
    };
  });

  return { goals };
}