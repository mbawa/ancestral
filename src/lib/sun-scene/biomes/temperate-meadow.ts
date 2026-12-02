import type { BiomeConfig } from "./types";

export const TEMPERATE_MEADOW: BiomeConfig = {
  id: "temperateMeadow",
  label: "Temperate meadow",
  skyKnots: [
    { el: -18, top: "#05070f", mid: "#0a1020", horizon: "#131a30" },
    { el: -12, top: "#0b1430", mid: "#1a2448", horizon: "#2c3358" },
    { el: -6, top: "#1b2b5e", mid: "#43406f", horizon: "#9a5a7a" },
    { el: -0.8, top: "#3a4f8f", mid: "#8a6a94", horizon: "#f08a5a" },
    { el: 3, top: "#4f78bf", mid: "#b9a0b4", horizon: "#ffb878" },
    { el: 10, top: "#5d9be0", mid: "#9bc4ea", horizon: "#ffe0b4" },
    { el: 25, top: "#4a90e2", mid: "#86bdf0", horizon: "#cfe8fb" },
    { el: 50, top: "#2f7fe0", mid: "#6fb0ec", horizon: "#bfe0fb" },
    { el: 90, top: "#2a74d8", mid: "#5ea6ea", horizon: "#b4daf9" },
  ],
  roles: {
    farHill: { base: "#7e9fb0", haze: 0.55 },
    midHill: { base: "#5f8f5b", haze: 0.3 },
    groundFar: { base: "#6aa04a", haze: 0.15 },
    ground: { base: "#4c8a3a" },
    leaf: { base: "#3f7d33" },
    leafDark: { base: "#2d5f27" },
    flowerA: { base: "#e0507a", light: 0.9 },
    flowerB: { base: "#f5d247" },
    flowerCenter: { base: "#8a5a12" },
    trunk: { base: "#6b4a2f", chroma: 0.8 },
    canopy: { base: "#357a3a" },
  },
};