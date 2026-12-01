// =============================================================================
// constants.ts — every number in the model, with its source.
// Legend:  [SOURCED]    value and source are stated on VitaminDcalc's methodology
//                       or in a paper we checked
//          [ASSUMPTION] value is ours or is not stated there. Verify manually.
// Reference method: https://vitamindcalc.com/methodology (reviewed Nov 2026)
// =============================================================================

import type { FitzpatrickType } from "./types";

// ---- Step 2: UV Index -------------------------------------------------------
/** [SOURCED] Madronich (2007): UVI ≈ 12.5 × cos(SZA)^2.42 (300 DU ozone, sea level, clear sky). */
export const MADRONICH_COEFF = 12.5;
export const MADRONICH_EXPONENT = 2.42;
/** [SOURCED] UVI set to zero when cos(SZA) <= 0.1 (SZA ≳ 84°). */
export const MIN_COS_SZA = 0.1;
/** [SOURCED] Madronich fit is validated to ±10% only for SZA <= 60° (cos >= 0.5). */
export const COS_SZA_VALIDATED_MIN = 0.5;
/**
 * [ASSUMPTION — not in their method] Altitude gain. Their limitations section cites
 * WHO "+10–12% per km" and Blumthaler 1997 (18% ±2%/km, clean alpine air).
 * We use the low end, 10%/km. Default altitude is 0, so this has no effect by default.
 * User sets it in the "More settings" modal.
 */
export const ALTITUDE_UVI_GAIN_PER_KM = 0.1;

/**
 * [SOURCED] Cloud multipliers on ambient UV: clear 1.0, partly 0.7, overcast 0.3.
 * LIMITATION: simplified. Thin or broken cloud can let through most UV.
 */
export const CLOUD_FACTOR = { clear: 1.0, partly: 0.7, overcast: 0.3 } as const;

/**
 * [ASSUMPTION — UI classification only, not in their method] "Low sun" threshold on
 * CLEAR-SKY UVI. UVI 3 is the WHO "moderate" level. With Madronich's formula it equals
 * cos(SZA) ≈ 0.554 → SZA ≈ 56° → sun elevation ≈ 34° (close to the 35° rule in our
 * original UI spec). Below it the UI shows "sun angle too low for vitamin D".
 * Supporting evidence: Holick et al. (2007, J Bone Miner Res 22:V28) report minimal,
 * if any, previtamin D3 production in winter at latitudes above ~35°; Webb, Kline &
 * Holick (1988) found none Nov–Feb at 42°N (Boston) and Oct–Mar at 52°N (Edmonton).
 * Does NOT change any calculated minutes.
 */
export const LOW_SUN_UVI_THRESHOLD = 3;

// ---- Step 3: UVI → dose -----------------------------------------------------
/** [SOURCED] ISO/CIE 17166:2019, WHO: 1 UVI = 25 mW/m² → 1.5 J/m² per minute. */
export const UVI_TO_J_PER_M2_PER_MIN = 1.5;
/** [SOURCED] McKenzie, Liley & Björn (2009): R = 2 − exp(0.25 − UVIclear / 2.5). */
export const R_A = 2;
export const R_B = 0.25;
export const R_C = 2.5;

// ---- Step 4: vitamin D target (SDD) ----------------------------------------
/** [SOURCED] Webb & Engelsen (2006): 87.6 J/m² CIE-174-weighted UV for Type I (lab lamp). */
export const SDD_TYPE_I_LAB_J_PER_M2 = 87.6;
/** [SOURCED] Dowdy, Sayre & Holick (2010): natural sun is 1.32× more efficient than FS lamps. */
export const NATURAL_SUN_EFFICIENCY = 1.32;
/** [SOURCED] = 87.6 / 1.32 = 66.36 J/m² (they quote 66.36). */
export const SDD_TYPE_I_SUN_J_PER_M2 = SDD_TYPE_I_LAB_J_PER_M2 / NATURAL_SUN_EFFICIENCY;
/** [SOURCED] 1 SDD ≈ 1,000 IU oral-equivalent. */
export const SDD_IU = 1000;
/**
 * [ASSUMPTION] Reference body area of the SDD = 25% BSA (from the SDD definition in
 * Webb & Engelsen 2006, "across 25% body surface area" on their page). We use it as the
 * denominator for linear area scaling. Their page does not give the formula explicitly.
 * Rough external cross-checks:
 *  - NIWA summary of McKenzie 2009 (UVI 1): our formulas give ≈ 23 min (full body,
 *    linear) and ≈ 233 min (face+hands) vs their ≈ 20 and ≈ 200.
 *  - Holick (2011 review, Table 1): arms and legs at 0.5 MED ≈ 3,000 IU; our model gives
 *    ≈ 2,200 IU at half-MED for ≥35% skin (Type 2, Miami, midday).
 */
export const SDD_REFERENCE_BSA = 0.25;
/**
 * Selectable targets (default first). 4000 = IOM upper limit for supplements;
 * 5000 = Vitamin D Council adult daily suggestion (upper limit 10,000, secondary
 * source: verify). The sun cannot overdose vitamin D (Holick 2007), but reaching these
 * by sun usually needs more UV than the 0.5 MED ceiling allows.
 */
export const TARGET_IU_OPTIONS = [1000, 600, 2000, 4000, 5000, 10000] as const;
export const DEFAULT_TARGET_IU = 1000;

// ---- Step 5: body geometry & area ------------------------------------------
/** [SOURCED] Pope & Godar (2010) full-cylinder GCF = 0.45 (mid-latitude range 0.42–0.51). */
export const GCF = 0.45;
/**
 * [SOURCED] Area scales linearly up to a plateau of 35% BSA ("conservative modeling
 * plateau", from Bøgh 2011 saturation near ~24% BSA and Jäger 2018).
 * EVIDENCE WE CHECKED (Dec 2026) — we found no credible source for linear scaling to 100%:
 *  - Bøgh et al. 2011 (Br J Dermatol 164:163): 6/12/24% BSA; dose mattered most; area
 *    mattered mainly at small doses; no significant dose response at 24%.
 *  - Webb et al. 2021 (Endocrine Connections, systematic review): more skin increases
 *    vitamin D "although not necessarily in a linear manner".
 *  - Anticancer Research meta-analysis: BSA effect "non-proportional"; face+hands gave
 *    ~8× more rise per % BSA than whole body.
 * LIMITATION: none of these tested 35–100% of the body at natural-sun doses, and
 * Holick's estimate for a bathing suit (1 MED ≈ 10–25k IU) is well above this model.
 * NOTE: McKenzie 2009 scales linearly to 100% area; this plateau is the biggest
 * deliberate divergence from it (up to ~2.9× longer times for swimwear/full body).
 */
export const BSA_PLATEAU = 0.35;

// ---- Step 6: skin / melanin -------------------------------------------------
/** [SOURCED] Melanin attenuation 1.00× (Type I) → 1.40× (Type VI), anchored to Young et al. 2020 (VI vs II = 1.3–1.4×). */
export const MELANIN_TYPE_I = 1.0;
export const MELANIN_TYPE_VI = 1.4;

// ---- Step 7: age & BMI ------------------------------------------------------
/** [SOURCED] Chalcraft et al. (2020): ageFactor = 0.87^((age−20)/10) after age 20. */
export const AGE_BASE = 0.87;
export const AGE_REF = 20;
/** [SOURCED] BMI dilution above 25: bmiFactor = 25 / BMI. */
export const BMI_THRESHOLD = 25;

// ---- Step 8: safety ---------------------------------------------------------
/**
 * [SOURCED] Stop strictly before 0.50 MED, using full horizontal ambient irradiance (no GCF).
 * WHY NOT HIGHER (checked Dec 2026): erythema becomes visible 4–6 h after exposure and
 * peaks at 24–48 h, so "stop at first pinkness" cannot be done in the sun; Webb et al.
 * 2021 find sub-erythemal doses more effective per unit dose than doses near a MED; and
 * we found no credible source recommending planned 1-MED exposures.
 */
export const SAFETY_MED_FRACTION = 0.5;
/**
 * [SOURCED] Sun-adapted skin multiplier on the burn ceiling.
 * Sheehan, Potten & Young (1998, Photochem Photobiol 68:588–592): 2 weeks of daily
 * 0.5 MED solar-simulated radiation raised the MED by a mean 1.4× (Type II) / 1.5× (III);
 * 0.75 MED gave 2.1× / 2.3×. Sheehan et al. (2002, J Invest Dermatol 118:825–829): protection
 * factors for erythema and thymine dimers were both ≈ 2 (Types II and IV) after 2 weeks of
 * daily 0.65 MED. We use the LOWEST reported mean (1.4).
 * LIMITATIONS: lab regimen on buttock skin; adaptation fades without regular sun; the
 * small inhibiting effect of a tan on vitamin D synthesis is ignored; applies to the
 * ceiling only, never to vitamin D time.
 */
export const ADAPTED_MED_FACTOR = 1.4;
/**
 * [SOURCED-SECONDARY] Typical MED per Fitzpatrick type, LOW END of the published range
 * (conservative = shorter burn limit). Source: J Cosmet Dermatol 2018;18(1):226–229,
 * doi:10.1111/jocd.12547, Table 1 (after Fitzpatrick), in mJ/cm² "eff":
 *   I 15–30 · II 25–35 · III 30–50 · IV 45–60 · V 60–100 · VI 100–120
 * Converted ×10 to J/m² and taking the low end:
 * ⚠ WARNING: that table's footnote says "dose of UVA and UVB radiation"; whether it is
 *   strictly CIE-erythemally weighted is unclear. Individual MEDs vary widely, especially
 *   Types V–VI (wide ranges in the literature).
 * TODO: confirm against CIE TC 6-48 "Typical Minimal Erythemal Doses" (paywalled).
 * Their calculator's own MED table is NOT published on their methodology page.
 */
export const MED_J_PER_M2: Record<FitzpatrickType, number> = {
  1: 150,
  2: 250,
  3: 300,
  4: 450,
  5: 600,
  6: 1000,
};

// ---- Step 9: solver ---------------------------------------------------------
/** [ASSUMPTION] Search window. Beyond 4 h we say "insufficient" rather than a silly number. */
export const MAX_SEARCH_MINUTES = 240;

/**
 * [ASSUMPTION] Body-area presets (from our UI spec; armsFace added as a distinct option).
 * NOTE: everything >= 0.35 gives the SAME minutes (plateau). The UI should show the
 * "more skin adds no extra vitamin D" note when result.areaCappedByPlateau is true.
 */
export const CLOTHING_PRESETS = {
  faceHands: 0.1,
  armsFace: 0.25,
  shortsTee: 0.4,
  swimwear: 0.8,
  fullBody: 1.0,
} as const;