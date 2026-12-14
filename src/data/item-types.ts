/**
 * UI-facing shapes for items and their groups. Like the food types these are
 * "DB-shaped" (numeric ids) but contain no React, so the data layer can cache them.
 */

export type ItemRole = "hero" | "villain" | "contested" | "baseline";
export type ItemRelationKind = "similar" | "variant" | "alternative";
export type GroupKind = "family" | "tag";

export interface ItemGroup {
  id: number;
  slug: string;
  name: string;
  description?: string;
  parentId: number | null;
  kind: GroupKind;
  /** Browse groups are used for breadcrumbs, the directory and "More from [group]". */
  isBrowse: boolean;
  sortOrder: number;
}

export interface ItemSource {
  id: number;
  slug: string;
  title: string;
  authorOrOrg?: string;
  year?: number;
  url?: string;
  sourceType: string;
  /** 1 strongest ... 9 placeholder. */
  tier: number;
  note?: string;
  locator?: string;
}

export interface ItemRelation {
  itemId: number;
  kind: ItemRelationKind;
}

export interface Item {
  id: number;
  slug: string;
  name: string;
  tagline?: string;
  overview: string;
  overviewMore?: string;
  safetyNote?: string;
  materialNote?: string;
  role?: ItemRole;
  primaryGroupId: number;
  /** Every group the item belongs to (families and tags), primary group included. */
  groupIds: number[];
  related: ItemRelation[];
  sources: ItemSource[];
}

/** Static seed shapes (src/data/items-seed.ts). Slugs, not ids. */
export interface ItemGroupSeed {
  slug: string;
  name: string;
  description?: string;
  parent: string | null;
  kind: GroupKind;
  browse?: boolean;
}

export interface ItemSourceSeed {
  slug: string;
  title: string;
  authorOrOrg: string;
  year?: number;
  url?: string;
  sourceType: "report" | "peer_reviewed" | "review" | "database" | "book" | "website" | "internal_placeholder";
  evidenceTier: 1 | 2 | 3 | 4 | 9;
  notes?: string;
}

export interface ItemSeed {
  slug: string;
  name: string;
  tagline: string;
  overview: string;
  overviewMore?: string;
  safetyNote?: string;
  materialNote?: string;
  role: ItemRole;
  /** First entry = primary browse group; the rest are extra groups (families or tags). */
  groups: string[];
  /** Slugs of real sources (the "pending" placeholder is attached to every item automatically). */
  sources?: { slug: string; note?: string; locator?: string }[];
}

export interface ItemRelationSeed {
  from: string;
  to: string;
  kind: ItemRelationKind;
}