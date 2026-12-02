import { TEMPERATE_MEADOW } from "./temperate-meadow";
import type { BiomeConfig, BiomeId } from "./types";

export const BIOMES: Record<BiomeId, BiomeConfig> = {
  temperateMeadow: TEMPERATE_MEADOW,
};
export type { BiomeConfig, BiomeId, RoleSpec, SkyKnot } from "./types";