import { getFoodImages } from "@/lib/food-images";
import { getEntityImages } from "@/lib/entity-images";
import type { GoalEntryView } from "@/data/goal-types";

/** Main image for a goal entry's target. Group targets have no single image. Server-only (uses fs). */
export function getEntryImageUrl(entry: Pick<GoalEntryView, "targetKind" | "targetSlug">): string | undefined {
  switch (entry.targetKind) {
    case "food":
      return getFoodImages(entry.targetSlug).main;
    case "item":
      return getEntityImages("items", entry.targetSlug).main;
    case "activity":
      return getEntityImages("activities", entry.targetSlug).main;
    default:
      return undefined;
  }
}