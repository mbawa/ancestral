import * as schema from "./schema";
import type { Db } from "./queries";

const RESEARCH_BASES = new Set(["trials", "observational", "expert-opinion"]);
const COMMUNITY_BASES = new Set(["follower-survey", "traditional-record"]);

/**
 * Diet rules the database cannot express as constraints. Also guards the Cache
 * Components build rule: /diets/[slug] needs at least one published diet.
 *
 * Fairness rule: every published diet must show BOTH finding blocks, "What research
 * shows" and "What followers and traditions report". An "unknown" finding counts
 * ("little controlled research yet"). The baseline diet is exempt from the community block.
 */
export async function verifyDiets(db: Db): Promise<{ checks: number; failures: string[] }> {
  const failures: string[] = [];
  let checks = 0;
  const expect = (ok: boolean, message: string) => {
    checks++;
    if (!ok) failures.push(message);
  };

  const [diets, entries, entrySources, dietSourceRows, findings, findingSources, foods, items, activities] =
    await Promise.all([
      db.select().from(schema.diets),
      db.select().from(schema.dietEntries),
      db.select().from(schema.dietEntrySources),
      db.select().from(schema.dietSources),
      db.select().from(schema.dietFindings),
      db.select().from(schema.dietFindingSources),
      db.select().from(schema.foods),
      db.select().from(schema.items),
      db.select().from(schema.activities),
    ]);
  const foodById = new Map(foods.map((x) => [x.id, x]));
  const itemById = new Map(items.map((x) => [x.id, x]));
  const activityById = new Map(activities.map((x) => [x.id, x]));

  expect(
    diets.some((d) => d.status === "published"),
    "no published diet: /diets/[slug] cannot be built (Cache Components needs at least one static param)",
  );

  for (const d of diets) {
    if (d.status !== "published") continue;
    const at = `diet ${d.slug}`;
    const dEntries = entries.filter((e) => e.dietId === d.id && e.status === "published");
    const dFindings = findings.filter((f) => f.dietId === d.id && f.status === "published");

    expect(!!d.caution, `${at}: published diets need a caution note`);
    expect(dietSourceRows.some((s) => s.dietId === d.id && s.role === "defines"), `${at}: needs a defining source`);
    expect(dEntries.length >= 1, `${at}: published but has no published entry`);
    expect(
      dEntries.some((e) => e.level === "excluded" || e.level === "limited") || d.fit === "baseline",
      `${at}: has nothing under "Foods to avoid"`,
    );
    expect(
      dFindings.some((f) => RESEARCH_BASES.has(f.basis)),
      `${at}: missing a "What research shows" finding (use kind "unknown" if there is little research)`,
    );
    if (d.fit !== "baseline") {
      expect(
        dFindings.some((f) => COMMUNITY_BASES.has(f.basis)),
        `${at}: missing a "What followers and traditions report" finding`,
      );
    }
  }

  for (const e of entries) {
    if (e.status !== "published") continue;
    const at = `diet entry ${e.id}`;
    expect(
      entrySources.some((s) => s.entryId === e.id && s.role === "defines"),
      `${at}: published but no source says the diet prescribes it`,
    );
    if (e.foodId !== null) expect(foodById.get(e.foodId)?.status === "published", `${at}: target food is not published`);
    if (e.itemId !== null) expect(itemById.get(e.itemId)?.status === "published", `${at}: target item is not published`);
    if (e.activityId !== null) {
      expect(activityById.get(e.activityId)?.status === "published", `${at}: target activity is not published`);
    }
  }

  for (const f of findings) {
    if (f.status !== "published") continue;
    // "Unknown" findings state a gap ("no controlled trials found"), so they need no source.
    if (f.kind !== "unknown") {
      expect(findingSources.some((s) => s.findingId === f.id), `diet finding ${f.id}: published but has no source`);
    }
  }

  return { checks, failures };
}