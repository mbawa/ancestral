// =============================================================================
// 04-light.ts — light state from solar elevation (+ cloud). Pure, deterministic.
// Everything visual (sky, vegetation, glow, rays, shadows) derives from this, so
// all latitudes behave correctly: a polar winter sun at 3° looks like golden hour
// all day, the equator's sunrise looks like Oslo's.
// =============================================================================

import { CLOUD_EFFECT, CURVES, SUN_LOOK } from "./constants";
import { DEG, smoothstep } from "./math";

/** Kasten–Young (1989) relative optical air mass; elevation in degrees. */
export function airMass(elevationDeg: number): number {
  const e = Math.max(elevationDeg, 0);
  return 1 / (Math.sin(e * DEG) + 0.50572 * Math.pow(e + 6.07995, -1.6364));
}

export interface LightState {
  /** Direct sunlight 0..1 (after cloud). */
  sunLight: number;
  /** Diffuse skylight 0..1. */
  ambient: number;
  /** Golden-hour warmth 0..1. */
  warmth: number;
  /** Multiplier for object lightness (≈0.22 night … ≈1 full sun). */
  brightness: number;
  /** Multiplier for object chroma. */
  chroma: number;
  /** Glow opacity 0..1 and halo radius (fraction of canvas width). */
  glow: number;
  glowRadius: number;
  /** Ray opacity 0..CURVES max. */
  rays: number;
  airMass: number;
  /** Sun disc colour. */
  discRgb: [number, number, number];
}

export function lightState(elevationDeg: number, cloud: number): LightState {
  const el = elevationDeg;
  const direct = smoothstep(CURVES.direct.from, CURVES.direct.to, el);
  const sunLight = direct * (1 - CLOUD_EFFECT.dimsSun * cloud);
  const ambient = smoothstep(CURVES.ambient.from, CURVES.ambient.to, el);
  const warmth = Math.exp(-(((el - CURVES.warmthCentre) / CURVES.warmthWidth) ** 2)) * (1 - 0.5 * cloud);
  const brightness = CURVES.brightness.night + CURVES.brightness.ambient * ambient + CURVES.brightness.direct * sunLight;
  const chroma = (0.65 + 0.35 * smoothstep(CURVES.chroma.from, CURVES.chroma.to, el)) * (1 - 0.35 * cloud);

  const m = Math.min(airMass(el), SUN_LOOK.airMassCap);
  const T = SUN_LOOK.tau.map((t) => Math.exp(-t * m));
  const discRgb: [number, number, number] = [
    SUN_LOOK.baseRgb[0],
    Math.round((SUN_LOOK.baseRgb[1] * T[1]) / T[0]),
    Math.round((SUN_LOOK.baseRgb[2] * T[2]) / T[0]),
  ];

  const glow = smoothstep(-6, 0, el) * (0.55 + 0.45 * smoothstep(0, 10, el)) * (1 - CLOUD_EFFECT.dimsGlow * cloud);
  const glowRadius = SUN_LOOK.glowRadius * (1 + SUN_LOOK.glowHorizonBoost * Math.exp(-Math.max(el, 0) / 10));
  const rays =
    SUN_LOOK.rayMaxOpacity * smoothstep(-2, 4, el) * (0.35 + 0.65 * Math.exp(-(((el - 8) / 22) ** 2))) * (1 - cloud);

  return { sunLight, ambient, warmth, brightness, chroma, glow, glowRadius, rays, airMass: m, discRgb };
}