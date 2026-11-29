// =============================================================================
// STEP 6 — SKIN TYPE (MELANIN ATTENUATION)
// -----------------------------------------------------------------------------
// Method: melanin attenuation modelled SEPARATELY from erythemal MED, as a monotonic
// interpolation from 1.00× (Type I) to 1.40× (Type VI), anchored to the 1.3–1.4×
// Type VI vs Type II ratio measured in vivo (Young et al. 2020).
//
// ⚠ WARNING — they don't publish the interpolation shape. ASSUMPTION: linear in type
//   index: factor = 1 + 0.08 × (type − 1) → I 1.00, II 1.08, III 1.16, IV 1.24, V 1.32,
//   VI 1.40. Check: VI/II = 1.296 ✓ (inside their 1.3–1.4 anchor).
// LIMITATION: Fitzpatrick type is a self-reported burn/tan history, not measured
// melanin. Real people vary within a type.
// =============================================================================

import { MELANIN_TYPE_I, MELANIN_TYPE_VI } from "./constants";
import type { FitzpatrickType } from "./types";

export function melaninFactor(type: FitzpatrickType): number {
  const step = (MELANIN_TYPE_VI - MELANIN_TYPE_I) / 5;
  return MELANIN_TYPE_I + step * (type - 1);
}