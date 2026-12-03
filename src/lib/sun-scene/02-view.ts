// =============================================================================
// 02-view.ts — where the sun appears on the canvas.
// -----------------------------------------------------------------------------
// A fixed virtual camera looks along `headingDeg` (compass azimuth). The sun's 3D
// direction is projected with a STEREOGRAPHIC projection (angle-preserving, smooth
// for any direction except exactly behind the camera, so no pops when the sun
// passes overhead). Result: sometimes visible, sometimes above the canvas (only
// glow/rays), sometimes behind the viewer. No special cases.
//
// HEADING RULE (deterministic from latitude + date only, never from time of day):
//   face the side where the sun culminates at local noon: south if latitude >=
//   noon declination, otherwise north. [DECISION] user may switch to "equatorward".
// MIRROR RULE (so the sun always moves in the slider's direction):
//   mirror = isRtl XOR facingNorth. Applied to final x (and shadow sideways sign).
// =============================================================================

import { VIEW, DISC_VISIBLE_MARGIN } from "./constants";

const DEG = Math.PI / 180;

export type HeadingMode = "noonSun" | "equatorward";

/** Compass heading the camera faces: 180 (south) or 0 (north). */
export function chooseHeading(latitudeDeg: number, noonDeclinationDeg: number, mode: HeadingMode = "noonSun"): 0 | 180 {
  if (mode === "equatorward") return latitudeDeg >= 0 ? 180 : 0;
  return latitudeDeg >= noonDeclinationDeg ? 180 : 0;
}

export function shouldMirror(headingDeg: number, isRtl: boolean): boolean {
  const facingNorth = headingDeg === 0;
  return isRtl !== facingNorth;
}

export interface Placement {
  /** 0..1 across the canvas width (0 = left), already mirrored. May be outside 0..1. */
  x: number;
  /** 0..1 down the canvas height (0 = top). May be outside 0..1. The horizon is straightened:
   *  elevation 0 always lands on `horizonYFraction()`, whatever the azimuth. */
  y: number;
  /** Angle between the sun and the camera's axis, degrees (0 = dead ahead, 180 = behind). */
  offAxisDeg: number;
  /** Sun above the horizon, in front of the camera, centre inside the canvas (+margin). */
  discVisible: boolean;
}

interface Raw {
  x: number;
  y: number;
  F: number;
}

function project(elevationDeg: number, azimuthDeg: number, headingDeg: number): Raw {
  const el = elevationDeg * DEG;
  const rel = (azimuthDeg - headingDeg) * DEG;
  const R = Math.sin(rel) * Math.cos(el);
  const F0 = Math.cos(rel) * Math.cos(el);
  const U0 = Math.sin(el);
  const p = VIEW.pitchDeg * DEG;
  const F = F0 * Math.cos(p) + U0 * Math.sin(p);
  const U = U0 * Math.cos(p) - F0 * Math.sin(p);
  const k = Math.max(1 + F, 1e-6); // stereographic denominator (→ 0 only exactly behind)
  const s = 0.5 / (2 * Math.tan((VIEW.hfovDeg * DEG) / 4)); // half-FOV → half canvas width
  return { x: 0.5 + (s * 2 * R) / k, y: (VIEW.aspect / 2 - (s * 2 * U) / k) / VIEW.aspect, F };
}

/** Canvas fraction (from the top) where the horizon sits on the camera's centre line. */
export function horizonYFraction(): number {
  return project(0, 0, 0).y;
}

export function placeSun(elevationDeg: number, azimuthDeg: number, headingDeg: number, mirror: boolean): Placement {
  const r = project(elevationDeg, azimuthDeg, headingDeg);
  // Straighten the horizon: stereographic curves it upward toward the sides. The correction
  // fades with elevation (× cos el) because near the zenith the azimuth is meaningless and
  // must not push the sun sideways-and-down into the canvas.
  const correction = horizonYFraction() - project(0, azimuthDeg, headingDeg).y;
  const y = r.y + Math.cos(elevationDeg * DEG) * Math.max(-0.5, Math.min(0.5, correction));
  const x = mirror ? 1 - r.x : r.x;
  const inside =
    x >= -DISC_VISIBLE_MARGIN && x <= 1 + DISC_VISIBLE_MARGIN && y >= -DISC_VISIBLE_MARGIN && y <= 1 + DISC_VISIBLE_MARGIN;
  return {
    x,
    y,
    offAxisDeg: Math.acos(Math.min(1, Math.max(-1, r.F))) / DEG,
    discVisible: elevationDeg > 0 && r.F > -0.9 && inside,
  };
}