import * as schema from "./schema";
import type { Db } from "./queries";

/**
 * Goal rules the database cannot express as constraints. Also guards the Cache
 * Components build rule: /goals/[slug] needs at least one published goal.
 * (Published entries needing a supporting source, and published targets, are
 * checked in verify-items.ts.)
 */
export async function verifyGoals(db: Db): Promise<{ checks: number; failures: string[] }> {
  const failures: string[] = [];
  let checks = 0;
  const expect = (ok: boolean, message: string) => {
    checks++;
    if (!ok) failures.push(message);
  };

  const [goals, entries] = await Promise.all([db.select().from(schema.goals), db.select().from(schema.goalEntries)]);

  expect(
    goals.some((g) => g.status === "published"),
    "no published goal: /goals/[slug] cannot be built (Cache Components needs at least one static param)",
  );

  for (const g of goals) {
    if (g.status !== "published") continue;
    const published = entries.filter((e) => e.goalId === g.id && e.status === "published");
    expect(published.length >= 1, `goal ${g.slug}: published but has no published entry`);
    expect(!!g.caution, `goal ${g.slug}: published goals need a caution note`);
  }

  for (const e of entries) {
    if (e.status !== "published") continue;
    expect(!!e.tag && e.tag.trim().length > 0, `goal entry ${e.id}: published but has no tag`);
    if (e.askInGame) {
      expect(!!e.question && e.question.trim().length > 0, `goal entry ${e.id}: in-game entries need a question`);
    }
  }

  return { checks, failures };
}