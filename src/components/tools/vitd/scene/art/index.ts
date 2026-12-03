import type { ComponentType } from "react";
import type { BiomeId } from "@/lib/sun-scene";
import TemperateMeadowArt from "./TemperateMeadowArt";

/** One art component per biome. Each reads its colour roles from CSS variables. */
export const ART: Record<BiomeId, ComponentType<{ horizonY: number; height: number }>> = {
  temperateMeadow: TemperateMeadowArt,
};