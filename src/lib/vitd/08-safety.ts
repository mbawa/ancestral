// =============================================================================
// STEP 8 — CONSERVATIVE SUBERYTHEMAL SAFETY LIMIT
// -----------------------------------------------------------------------------
// Method: the minute loop checks the ambient erythemal dose BEFORE adding each minute and
// stops strictly before 0.50 MED, using full horizontal ambient irradiance (NO cylinder
// factor) because burns are local on upward-facing skin (nose, shoulders).
//
// ⚠ WARNING — MED per Fitzpatrick type is not on their methodology page. Our values are
//   ASSUMPTIONS from the low end of published ranges (see constants.ts). Lower MED →
//   shorter safe time → more conservative. Verify against a cited table.
// LIMITATIONS (theirs): even suberythemal UV causes DNA lesions (CPDs; Young 1998,
// Sheehan 2002); photosensitizing medications change MED; sunscreen not modelled.
// UI RULE: always show this limit next to the minutes figure.
// =============================================================================

import { MED_J_PER_M2, SAFETY_MED_FRACTION } from "./constants";
import type { FitzpatrickType } from "./types";

/** Erythemal dose ceiling (J/m², horizontal ambient) for a skin type. */
export function safetyCeilingJPerM2(type: FitzpatrickType): number {
  return MED_J_PER_M2[type] * SAFETY_MED_FRACTION;
}