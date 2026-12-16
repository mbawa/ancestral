import * as schema from "./schema";
import type { Db } from "./queries";

/**
 * Structural rules for activities that the database cannot express as constraints
 * (they span tables). Also guards the Cache Components build rule: every
 * generateStaticParams needs at least one published row.
 */
export async function verifyActivities(db: Db): Promise<{ checks: number; failures: string[] }> {
  const failures: string[] = [];
  let checks = 0;
  const expect = (ok: boolean, message: string) => {
    checks++;
    if (!ok) failures.push(message);
  };

  const [groups, activities, members, sourceRows, relations] = await Promise.all([
    db.select().from(schema.groups),
    db.select().from(schema.activities),
    db.select().from(schema.activityGroupMembers),
    db.select().from(schema.activitySources),
    db.select().from(schema.activityRelations),
  ]);
  const groupById = new Map(groups.map((g) => [g.id, g]));
  const activityById = new Map(activities.map((a) => [a.id, a]));

  expect(
    activities.some((a) => a.status === "published"),
    "no published activity: /activities/[slug] cannot be built (Cache Components needs at least one static param)",
  );
  expect(
    groups.some((g) => g.domain === "activity"),
    "no activity group: /activities/category/[slug] cannot be built",
  );

  for (const a of activities) {
    const primary = groupById.get(a.primaryGroupId);
    expect(!!primary && primary.domain === "activity", `activity ${a.slug}: primary group must be an activity-domain group`);
    expect(!!primary && primary.isBrowse, `activity ${a.slug}: primary group must be a browse group`);

    const memberGroupIds = members.filter((m) => m.activityId === a.id).map((m) => m.groupId);
    expect(memberGroupIds.includes(a.primaryGroupId), `activity ${a.slug}: primary group is not in its memberships`);
    for (const gid of memberGroupIds) {
      expect(
        groupById.get(gid)?.domain === "activity",
        `activity ${a.slug}: member group ${gid} is not an activity-domain group`,
      );
    }

    if (a.status === "published") {
      const n = sourceRows.filter((s) => s.activityId === a.id).length;
      expect(n >= 1, `activity ${a.slug}: published but has no source (attach at least the pending placeholder)`);
    }
  }

  for (const r of relations) {
    const related = activityById.get(r.relatedActivityId);
    expect(!!related, `activity relation ${r.activityId} -> ${r.relatedActivityId}: target missing`);
    if (r.kind === "alternative" && related) {
      const from = activityById.get(r.activityId);
      if (from?.status === "published") {
        expect(related.status === "published", `activity ${from.slug}: alternative ${related.slug} is not published`);
      }
    }
  }

  return { checks, failures };
}