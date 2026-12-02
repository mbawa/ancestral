// A biome is DATA only: palette knots and colour roles. Artwork (SVG) lives in the
// component layer and reads the roles through CSS variables --ss-<role>.
// Adding a climate = one config file + one art component. The solar engine is untouched.

export interface SkyKnot {
  /** Solar elevation in degrees at which this palette applies. */
  el: number;
  top: string;
  mid: string;
  horizon: string;
}

export interface RoleSpec {
  /** Colour in full midday light, "#rrggbb". */
  base: string;
  /** 0..1: how much distance haze mixes in the current horizon colour (far hills ≈ 0.5). */
  haze?: number;
  /** Per-role response multipliers (default 1). */
  light?: number;
  chroma?: number;
  warm?: number;
}

export type BiomeId = "temperateMeadow";

export interface BiomeConfig {
  id: BiomeId;
  label: string;
  /** Sorted by ascending elevation. */
  skyKnots: SkyKnot[];
  roles: Record<string, RoleSpec>;
}