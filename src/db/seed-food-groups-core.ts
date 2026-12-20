import { and, eq } from "drizzle-orm";
import * as schema from "./schema";
import type { Db } from "./queries";
import { FOOD_GROUP_RENAMES, FOOD_GROUPS } from "@/data/food-groups-seed";

/**
 * Adds the food group families. Safe to re-run:
 * - new groups are inserted with ON CONFLICT DO NOTHING (existing ids and slugs never change),
 * - a rename only applies while the stored name still equals the old default,
 * - a description is filled only when empty,
 * - sort order is always set, so the directory shows a sensible order.
 */
export interface FoodGroupSeedResult {
  total: number;
  added: number;
  renamed: number;
}

export async function seedFoodGroups(db: Db): Promise<FoodGroupSeedResult> {
  const before = await db.select({ slug: schema.foodGroups.slug }).from(schema.foodGroups);
  const existing = new Set(before.map((r) => r.slug));

  const idBySlug = new Map<string, number>();
  for (let i = 0; i < FOOD_GROUPS.length; i++) {
    const g = FOOD_GROUPS[i];
    await db
      .insert(schema.foodGroups)
      .values({
        slug: g.slug,
        name: g.name,
        description: g.description,
        parentId: g.parent ? idBySlug.get(g.parent)! : null,
        kind: g.kind,
        isBrowse: !!g.browse,
        sortOrder: (i + 1) * 10,
      })
      .onConflictDoNothing();
    const [row] = await db.select().from(schema.foodGroups).where(eq(schema.foodGroups.slug, g.slug));
    idBySlug.set(g.slug, row.id);

    if (!row.description) {
      await db.update(schema.foodGroups).set({ description: g.description }).where(eq(schema.foodGroups.id, row.id));
    }
    await db.update(schema.foodGroups).set({ sortOrder: (i + 1) * 10 }).where(eq(schema.foodGroups.id, row.id));
  }

  let renamed = 0;
  for (const r of FOOD_GROUP_RENAMES) {
    const done = await db
      .update(schema.foodGroups)
      .set({ name: r.to })
      .where(and(eq(schema.foodGroups.slug, r.slug), eq(schema.foodGroups.name, r.from)))
      .returning({ id: schema.foodGroups.id });
    renamed += done.length;
  }

  return {
    total: FOOD_GROUPS.length,
    added: FOOD_GROUPS.filter((g) => !existing.has(g.slug)).length,
    renamed,
  };
}