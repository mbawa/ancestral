// =============================================================================
// STEP 5 — BODY GEOMETRY AND EXPOSED AREA
// -----------------------------------------------------------------------------
// UVI is defined for a flat horizontal sensor; a standing person is closer to a vertical
// cylinder getting direct sun plus a large diffuse UVB share (Seckmeyer et al. 2013).
// Method: Geometric Conversion Factor GCF = 0.45 (Pope & Godar 2010; range 0.42–0.51).
// Area: linear up to a conservative 35% BSA plateau (Bøgh 2011, Jäger 2018).
//
// LIMITATIONS: GCF is a mid-latitude, standing-posture average. Lying down (sunbathing)
// exposes more horizontal skin, so real synthesis could be HIGHER than modelled.
// DESIGN NOTE: because of the plateau, "Shorts & tee" (40%), "Swimwear" (80%) and
// "Full body" (100%) give IDENTICAL minutes. Only "Face & hands" differs. Consider
// merging those presets in the UI, or just explain the plateau.
// =============================================================================

import { BSA_PLATEAU, GCF } from "./constants";

/** 5a. Horizontal vitamin D dose → dose on a standing body. */
export function applyBodyGeometry(horizontalDose: number): number {
  return horizontalDose * GCF;
}

/** 5b. Effective area after the plateau. */
export function effectiveAreaFraction(bodyAreaFraction: number): number {
  return Math.min(Math.max(bodyAreaFraction, 0), BSA_PLATEAU);
}

export function isAreaCappedByPlateau(bodyAreaFraction: number): boolean {
  return bodyAreaFraction > BSA_PLATEAU;
}