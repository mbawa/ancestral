import type { DietFit, DietLevel, FindingBasis, FindingKind, PrepTag } from "./diet-types";
import type { TargetKind } from "./goal-types";

export interface DietSourceView {
  id: number;
  slug: string;
  title: string;
  authorOrOrg?: string;
  year?: number;
  url?: string;
  sourceType: string;
  tier: number;
  role: string;
  note?: string;
}

export interface DietMemberLink {
  name: string;
  href: string;
}

export interface DietEntryView {
  id: number;
  level: DietLevel;
  /** eat = Foods to eat, avoid = Foods to avoid, habits = activities and items it pairs with. */
  section: "eat" | "avoid" | "habits";
  targetKind: TargetKind;
  targetName: string;
  targetSlug: string;
  href: string;
  prep: PrepTag[];
  note?: string;
  /** For group targets: published foods covered (minus ones with their own entry). */
  members?: DietMemberLink[];
  sources: DietSourceView[];
}

export interface DietFindingView {
  id: number;
  kind: FindingKind;
  basis: FindingBasis;
  text: string;
  sources: DietSourceView[];
}

export interface DietRelatedView {
  slug: string;
  name: string;
  kind: string;
  note?: string;
}

export interface Diet {
  id: number;
  slug: string;
  name: string;
  tagline?: string;
  overview: string;
  overviewMore?: string;
  origin?: string;
  fit: DietFit;
  fitNote?: string;
  caution?: string;
  entries: DietEntryView[];
  findings: DietFindingView[];
  /** The diet's own definition documents. */
  sources: DietSourceView[];
  related: DietRelatedView[];
}