// =============================================================================
// types.ts — shared types for the vitamin D sun-exposure engine
// =============================================================================

export type FitzpatrickType = 1 | 2 | 3 | 4 | 5 | 6;

/** Coarse cloud buckets (VitaminDcalc methodology §2). */
export type CloudCover = "clear" | "partly" | "overcast";

export interface ExposureInput {
  // ---- REQUIRED (always visible in the UI) ---------------------------------
  latitude: number; // degrees, north positive
  longitude: number; // degrees, EAST positive
  timeZone: string; // IANA zone, e.g. "Africa/Lagos"
  date: string; // local calendar date at the location, "YYYY-MM-DD"
  localTime: string; // local clock time exposure STARTS, "HH:MM" (24h)
  skinType: FitzpatrickType;
  bodyAreaFraction: number; // exposed skin as 0..1 of body surface area (BSA)

  // ---- OPTIONAL ------------------------------------------------------------
  targetIU?: number; // default 1000 (1 SDD)

  // ---- FINE-TUNE ("More settings") — defaults live in 00-inputs.ts ---------
  cloudCover?: CloudCover;
  age?: number; // years
  weightKg?: number;
  heightCm?: number;
  altitudeM?: number;
}

export interface ResolvedInputs {
  latitude: number;
  longitude: number;
  timeZone: string;
  date: string;
  localTime: string;
  skinType: FitzpatrickType;
  bodyAreaFraction: number;
  targetIU: number;
  cloudCover: CloudCover;
  age: number;
  weightKg?: number;
  heightCm?: number;
  altitudeM: number;
}

/** One line telling the user (and us) that a default was used and what it does. */
export interface AssumptionNote {
  factor: string;
  used: string;
  effect: string;
}

/**
 * ok           = target reachable before the 0.5 MED safety ceiling
 * no_uvb       = sun too low at the chosen time (cos SZA <= 0.1): no usable UVB
 * unsafe       = 0.5 MED reached before the target IU
 * insufficient = sun sets (or the search window ends) before target or ceiling
 */
export type ExposureStatus = "ok" | "no_uvb" | "unsafe" | "insufficient";

export interface ExposureResult {
  status: ExposureStatus;
  targetIU: number;
  /** Exact minutes (fractional) to reach targetIU, or null if not reachable. */
  minutesToTarget: number | null;
  /** Same, rounded UP to whole minutes for display. */
  minutesToTargetDisplay: number | null;
  /** Minutes until 0.5 MED is reached, or null if never within the window. */
  safeMinutes: number | null;
  /** IU accumulated by the time the loop stopped (target, safety, or sunset). */
  iuAtStop: number;
  /** Snapshot of the first minute, useful for debugging and UI hints. */
  startSnapshot: {
    solarZenithDeg: number;
    uviClear: number;
    uviAmbient: number;
    iuPerMinute: number;
  };
  /** Defaults that were applied, with their directional effect. */
  assumptions: AssumptionNote[];
  /** Model-limit warnings (low sun, plateau reached, ...). */
  warnings: string[];
  startUtcIso: string;
}