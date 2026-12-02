// =============================================================================
// 03-shadow.ts — shadow geometry from the sun direction (same camera as 02-view).
// -----------------------------------------------------------------------------
// A vertical object of height 1 casts a ground shadow of length L = cot(elevation)
// (clamped) pointing AWAY from the sun's horizontal direction. In the camera frame:
//   sideways (right +) = −L · sin(az − heading)
//   depth (away  +)    = −L · cos(az − heading)
// Screen offset of the shadow TIP per unit object height (oblique 2.5D):
//   dx = sideways            (flipped when the scene is mirrored)
//   dy = −depth · foreshorten  (down is +; away from viewer = up on screen)
// =============================================================================

import { SHADOW } from "./constants";

const DEG = Math.PI / 180;

export interface ShadowParams {
  /** Screen offset of the shadow tip, in object heights. */
  dx: number;
  dy: number;
  /** 0..1: fades to 0 near the horizon (no direct sun, diffuse light). */
  strength: number;
}

export function shadowParams(
  elevationDeg: number,
  azimuthDeg: number,
  headingDeg: number,
  mirror: boolean,
): ShadowParams {
  if (elevationDeg <= 0) return { dx: 0, dy: 0, strength: 0 };
  const L = Math.min(SHADOW.maxLength, 1 / Math.tan(elevationDeg * DEG));
  const rel = (azimuthDeg - headingDeg) * DEG;
  const sideways = -L * Math.sin(rel);
  const depth = -L * Math.cos(rel);
  const t = (elevationDeg - SHADOW.fadeStartDeg) / (SHADOW.fadeEndDeg - SHADOW.fadeStartDeg);
  const c = Math.min(1, Math.max(0, t));
  return {
    dx: mirror ? -sideways : sideways,
    dy: -depth * SHADOW.foreshorten,
    strength: c * c * (3 - 2 * c), // smoothstep
  };
}