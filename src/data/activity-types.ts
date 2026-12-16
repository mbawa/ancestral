/**
 * UI-facing shapes for activities. Groups, sources and relations have the same
 * shape as for items, so those types are reused.
 */
import type {
  ItemGroup,
  ItemGroupSeed,
  ItemRelation,
  ItemRelationKind,
  ItemRelationSeed,
  ItemRole,
  ItemSource,
  ItemSourceSeed,
} from "./item-types";

export type ActivityRole = ItemRole;
export type ActivityRelationKind = ItemRelationKind;
export type ActivityGroup = ItemGroup;
export type ActivitySource = ItemSource;
export type ActivityRelation = Omit<ItemRelation, "itemId"> & { activityId: number };
export type ActivityGroupSeed = ItemGroupSeed;
export type ActivitySourceSeed = ItemSourceSeed;
export type ActivityRelationSeed = ItemRelationSeed;

export interface Activity {
  id: number;
  slug: string;
  name: string;
  tagline?: string;
  overview: string;
  overviewMore?: string;
  safetyNote?: string;
  howToStart?: string;
  role?: ActivityRole;
  primaryGroupId: number;
  /** Every group the activity belongs to (families and tags), primary group included. */
  groupIds: number[];
  related: ActivityRelation[];
  sources: ActivitySource[];
}

export interface ActivitySeed {
  slug: string;
  name: string;
  tagline: string;
  overview: string;
  overviewMore?: string;
  safetyNote?: string;
  howToStart?: string;
  role: ActivityRole;
  /** First entry = primary browse group; the rest are extra groups (families or tags). */
  groups: string[];
  /** Real sources (the "pending" placeholder is attached to every activity automatically). */
  sources?: { slug: string; note?: string; locator?: string }[];
}