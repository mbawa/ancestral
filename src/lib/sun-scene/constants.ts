// =============================================================================
// constants.ts — every tunable number of the sun-scene engine lives here.
// =============================================================================

/**
 * Virtual camera.
 * hfovDeg: horizontal field of view. pitchDeg: camera tilted UP by this much.
 * aspect: canvas height / width. 1 = square: the horizon sits ≈ 71% down, which leaves a
 * ground strip (≈ 29%) exactly the height of the result text laid over it, and the top of
 * the canvas is ≈ 80° elevation on the centre line.
 */
export const VIEW = { hfovDeg: 110, pitchDeg: 25, aspect: 1 } as const;

/** Disc counts as visible while its centre is inside the canvas grown by this margin. */
export const DISC_VISIBLE_MARGIN = 0.04;

/** The sun is "in front" for glow purposes below FRONT_FULL° off-axis and fades out by FRONT_NONE°. */
export const GLOW_FRONT = { fullDeg: 70, noneDeg: 125 } as const;

/** Glow/ray positions are clamped to this canvas-fraction range (keeps numbers sane when the sun is behind). */
export const GLOW_POS_CLAMP = { min: -0.8, max: 1.8 } as const;

/** Shadow model (2.5D). */
export const SHADOW = {
  /** Longest shadow in object heights (cot ≈ 14°). */
  maxLength: 4,
  /** Ground foreshortening of toward/away distances relative to sideways ones. */
  foreshorten: 0.45,
  /** Shadows fade in between these solar elevations (degrees). */
  fadeStartDeg: 0,
  fadeEndDeg: 4,
  color: "#0b1633",
  maxOpacity: 0.34,
} as const;

/** Look of the sun (fractions of canvas width unless stated). */
export const SUN_LOOK = {
  discRadius: 0.035,
  glowRadius: 0.42,
  glowHorizonBoost: 0.8, // halo grows by up to +80% near the horizon
  rayCount: 16,
  rayMaxOpacity: 0.32,
  /** Rays rotate this many degrees per degree of solar hour angle (moves only with the slider). */
  rayRotation: 0.35,
  /** Relative optical depth per colour channel (Rayleigh-like), used with air mass. */
  tau: [0.06, 0.12, 0.25] as const,
  /** Air mass is capped here for the disc colour (orange-red instead of near black). */
  airMassCap: 15,
  baseRgb: [255, 250, 240] as const,
} as const;

/** Light curves as functions of solar elevation (degrees). Every palette is driven by these. */
export const CURVES = {
  direct: { from: -1, to: 12 }, // direct sunlight ramps in over this elevation range
  ambient: { from: -14, to: 6 }, // diffuse skylight
  warmthCentre: 2, // golden-hour peak elevation
  warmthWidth: 10,
  chroma: { from: -2, to: 20 },
  brightness: { night: 0.3, ambient: 0.3, direct: 0.4 },
  warmHue: 60, // OKLCH hue (degrees) that warm light pulls colours toward
  warmHueShift: 0.2,
  dusk: { maxAlpha: 0.55, color: "#0a123c" },
  warm: { maxAlpha: 0.09, color: "#ff8c3c" },
} as const;

/** Weather separate from biome: cloud cover as a 0..1 amount. */
export const CLOUD_AMOUNT = { clear: 0, partly: 0.4, overcast: 0.85 } as const;
export const CLOUD_EFFECT = { dimsSun: 0.7, dimsGlow: 0.8, desaturate: 0.6 } as const;