// =============================================================================
// STEP 8 — CONSERVATIVE SUBERYTHEMAL SAFETY LIMIT
// -----------------------------------------------------------------------------
// Method: the minute loop checks the ambient erythemal dose BEFORE adding each minute and
// stops strictly before 0.50 MED, using full horizontal ambient irradiance (NO cylinder
// factor) because burns are local on upward-facing skin (nose, shoulders).
//
// Optional "sun-adapted" multiplier (×1.4): sourced from Sheehan et al. 1998/2002 (see
// constants.ts). It raises the ceiling only; vitamin D time is unaffected.
//
// MED per Fitzpatrick type: low end of the published ranges (see constants.ts for the
// source, its caveats, and the CIE TC 6-48 TODO). Lower MED → shorter safe time → more
// conservative. Their calculator's own MED table is not published.
// LIMITATIONS (theirs): even suberythemal UV causes DNA lesions (CPDs; Young 1998,
// Sheehan 2002); photosensitizing medications change MED; sunscreen not modelled.
// UI RULE: always show this limit next to the minutes figure, worded as a modelled
// ceiling, not as a recommended time in the sun.
// =============================================================================

import { ADAPTED_MED_FACTOR, MED_J_PER_M2, SAFETY_MED_FRACTION } from "./constants";
import type { FitzpatrickType } from "./types";

/** Erythemal dose ceiling (J/m², horizontal ambient) for a skin type. */
export function safetyCeilingJPerM2(type: FitzpatrickType, adapted = false): number {
  return MED_J_PER_M2[type] * SAFETY_MED_FRACTION * (adapted ? ADAPTED_MED_FACTOR : 1);
}