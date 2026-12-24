import type { TargetKind } from "./goal-types";

export type DietFit = "high" | "partial" | "low" | "baseline";
export type DietLevel = "staple" | "regular" | "occasional" | "limited" | "excluded";
export type PrepTag = "raw" | "soaked" | "sprouted" | "fermented" | "cooked" | "grass-fed" | "pastured" | "organic";
export type FindingKind = "benefit" | "risk" | "unknown" | "context";
export type FindingBasis = "trials" | "observational" | "expert-opinion" | "follower-survey" | "traditional-record";

/** Labels shown on entries. Staple, Regular and Occasional sit under "Foods to eat"; Limit and Avoid under "Foods to avoid". */
export const LEVEL_LABEL: Record<DietLevel, string> = {
  staple: "Staple",
  regular: "Regular",
  occasional: "Occasional",
  limited: "Limit",
  excluded: "Avoid",
};
export const EAT_LEVELS: DietLevel[] = ["staple", "regular", "occasional"];
export const AVOID_LEVELS: DietLevel[] = ["limited", "excluded"];

export const FIT_LABEL: Record<DietFit, string> = {
  high: "High fit",
  partial: "Partial fit",
  low: "Low fit",
  baseline: "Typical modern diet",
};

export const BASIS_LABEL: Record<FindingBasis, string> = {
  trials: "Controlled trials",
  observational: "Observational studies",
  "expert-opinion": "Expert opinion and guidelines",
  "follower-survey": "Follower survey",
  "traditional-record": "Traditional record",
};
/** Findings are shown in two equal blocks. */
export const RESEARCH_BASES: FindingBasis[] = ["trials", "observational", "expert-opinion"];
export const COMMUNITY_BASES: FindingBasis[] = ["follower-survey", "traditional-record"];

// ---- Seed shapes (src/data/diets-seed.ts): slugs, not ids ------------------------------------

export interface DietSourceSeed {
  slug: string;
  title: string;
  authorOrOrg: string;
  year?: number;
  url: string;
  sourceType: "peer_reviewed" | "report" | "review" | "book" | "website";
  evidenceTier: 1 | 2 | 3 | 4;
}

export interface DietEntrySeed {
  target: { kind: TargetKind; slug: string };
  level: DietLevel;
  prep?: PrepTag[];
  note?: string;
  /** What says the diet prescribes this (its own guidelines, or a description of how it is followed). */
  sources: { slug: string; role?: "defines" | "context"; note: string; locator?: string }[];
}

export interface DietFindingSeed {
  kind: FindingKind;
  basis: FindingBasis;
  text: string;
  /** Required for benefit and risk findings; optional for "unknown". */
  sources?: { slug: string; note: string; locator?: string }[];
}

export interface DietSeed {
  slug: string;
  name: string;
  tagline: string;
  overview: string;
  overviewMore?: string;
  origin: string;
  fit: DietFit;
  fitNote: string;
  caution: string;
  status: "published" | "hold" | "draft";
  sortOrder: number;
  sources: { slug: string; role?: "defines" | "context"; note: string }[];
  entries: DietEntrySeed[];
  findings: DietFindingSeed[];
}

export interface DietRelationSeed {
  from: string;
  to: string;
  kind: "similar" | "contrast" | "variant";
  note: string;
}