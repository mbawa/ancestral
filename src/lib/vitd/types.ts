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
  timeZone: string; // IANA zone, e.g. "Africa/Lagos" (UI derives it from the coordinates)
  date: string; // local calendar date at the location, "YYYY-MM-DD"
  localTime: string; // local clock time exposure STARTS, "HH:MM" (24h)
  skinType: FitzpatrickType;
  bodyAreaFraction: number; // exposed skin as 0..1 of body surface area (BSA)

  // ---- OPTIONAL ------------------------------------------------------------
  targetIU?: number; // default 1000 (1 SDD)

  // ---- FINE-TUNE ("More settings" modal) — defaults live in 00-inputs.ts ----
  cloudCover?: CloudCover;
  age?: number; // years; if omitted, NO age adjustment is applied
  weightKg?: number;
  heightCm?: number;
  altitudeM?: number;
  /** Regularly sun-exposed (tanned) skin: raises the burn ceiling ×1.4. Default false. */
  sunAdapted?: boolean;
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
  age?: number;
  weightKg?: number;
  heightCm?: number;
  altitudeM: number;
  sunAdapted: boolean;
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

/**
 * Sun-ANGLE quality at the start time (clouds ignored; this is geometry only).
 * none: sun at/below the horizon for the model (cos SZA <= 0.1) → no UVB.
 *       UI: "No vitamin D from sunlight at this time".
 * low:  clear-sky UVI < 3 (sun elevation below ≈ 34°). UVB is weak: vitamin D
 *       takes long or is impractical. UI: "Sun angle too low for vitamin D".
 * good: clear-sky UVI >= 3.
 * UI-classification only; it never changes the calculated minutes.
 */
export type SunQuality = "none" | "low" | "good";

export interface ExposureResult {
  status: ExposureStatus;
  sunQuality: SunQuality;
  targetIU: number;
  /** Exact minutes (fractional) to reach targetIU, or null if not reachable. */
  minutesToTarget: number | null;
  /** Same, rounded UP to whole minutes for display. */
  minutesToTargetDisplay: number | null;
  /**
   * Modelled minutes until 0.5 MED (× adaptation factor if set) is reached, or null if
   * never within the window. This is a model ceiling, NOT a recommended exposure time.
   */
  safeMinutes: number | null;
  /** IU accumulated by the time the loop stopped (target, safety, or sunset). */
  iuAtStop: number;
  /** True when the exposed area exceeds the 35% plateau (extra skin adds no IU). */
  areaCappedByPlateau: boolean;
  /** Snapshot of the first minute, useful for debugging and UI hints. */
  startSnapshot: {
    solarZenithDeg: number;
    solarElevationDeg: number;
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