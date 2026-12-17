/**
 * UI-facing shapes for goals and their entries, plus the static seed shapes.
 * No React in here, so the data layer can cache them.
 */

export type GoalAction = "start" | "increase" | "keep" | "reduce" | "stop";
export type EvidenceLevel = "strong" | "moderate" | "limited" | "traditional" | "debated";
export type Impact = "high" | "medium" | "low";
export type TargetKind = "food" | "item" | "activity" | "food-group" | "item-group" | "activity-group";
export type SourceStance = "supports" | "contradicts" | "context";

/** start / increase / keep help the goal (tick); reduce / stop hinder it (cross). */
export const HELPING_ACTIONS: GoalAction[] = ["start", "increase", "keep"];

export const ACTION_WORD: Record<GoalAction, string> = {
  start: "Start",
  increase: "More",
  keep: "Keep",
  reduce: "Less",
  stop: "Stop",
};

export const EVIDENCE_LABEL: Record<EvidenceLevel, string> = {
  strong: "Strong evidence",
  moderate: "Moderate evidence",
  limited: "Limited evidence",
  traditional: "Traditional use",
  debated: "Debated",
};

export interface GoalSource {
  id: number;
  slug: string;
  title: string;
  authorOrOrg?: string;
  year?: number;
  url?: string;
  sourceType: string;
  tier: number;
  stance: SourceStance;
  note?: string;
  locator?: string;
}

export interface GoalMemberLink {
  name: string;
  href: string;
}

export interface GoalEntryView {
  id: number;
  action: GoalAction;
  /** Derived from the action, never stored. */
  helps: boolean;
  actionWord: string;
  /** labelOverride when set, otherwise the target's name. */
  title: string;
  targetKind: TargetKind;
  targetName: string;
  targetSlug: string;
  /** Page of the target (null for food groups, which have no page yet). */
  href: string | null;
  tag?: string;
  question?: string;
  summary: string;
  evidenceLevel: EvidenceLevel;
  impact: Impact;
  /** Ready-to-show text such as "7 hours a day". */
  frequency?: string;
  frequencyNote?: string;
  caution?: string;
  sources: GoalSource[];
  /** For group targets: the published members covered by this entry (minus ones with their own entry). */
  members?: GoalMemberLink[];
}

export interface Goal {
  id: number;
  slug: string;
  name: string;
  tagline?: string;
  overview: string;
  overviewMore?: string;
  caution?: string;
  heroImageAlt?: string;
  heroImageCredit?: string;
  isSensitive: boolean;
  entries: GoalEntryView[];
}

// ---- Seed shapes (src/data/goals-seed.ts): slugs, not ids ---------------------------------

export interface GoalEntrySeed {
  target: { kind: TargetKind; slug: string };
  action: GoalAction;
  labelOverride?: string;
  summary: string;
  tag: string;
  question?: string;
  evidenceLevel: EvidenceLevel;
  impact: Impact;
  frequency?: { amount: number; unit: "times" | "minutes" | "hours" | "servings" | "days"; period: "day" | "week" | "month"; note?: string };
  caution?: string;
  sources: { slug: string; stance?: SourceStance; note: string; locator?: string }[];
}

export interface GoalSeed {
  slug: string;
  name: string;
  tagline: string;
  overview: string;
  overviewMore?: string;
  caution?: string;
  isSensitive?: boolean;
  /** hold = created but not shown until its claims are sourced. */
  status: "published" | "hold" | "draft";
  sortOrder: number;
  entries: GoalEntrySeed[];
}

export interface GoalSourceSeed {
  slug: string;
  title: string;
  authorOrOrg: string;
  year?: number;
  url: string;
  sourceType: "peer_reviewed" | "report" | "review";
  evidenceTier: 1 | 2 | 3 | 4;
}