import type { DietEntrySeed, DietRelationSeed, DietSeed, DietSourceSeed } from "./diet-types";

/** More diets, one batch per block. Same rules as diets-seed.ts. */

export const MORE_DIET_SOURCES: DietSourceSeed[] = [
  {
    slug: "estruch-2018-predimed",
    title: "Primary Prevention of Cardiovascular Disease with a Mediterranean Diet Supplemented with Extra-Virgin Olive Oil or Nuts",
    authorOrOrg: "Estruch R, et al. (PREDIMED Study Investigators). New England Journal of Medicine",
    year: 2018,
    url: "https://doi.org/10.1056/NEJMoa1800389",
    sourceType: "peer_reviewed",
    evidenceTier: 2,
  },
  {
    slug: "harvard-predimed-retraction",
    title: "PREDIMED Study Retraction and Republication",
    authorOrOrg: "Harvard T.H. Chan School of Public Health, The Nutrition Source",
    year: 2018,
    url: "https://nutritionsource.hsph.harvard.edu/2018/06/22/predimed-retraction-republication",
    sourceType: "review",
    evidenceTier: 3,
  },
  {
    slug: "unesco-mediterranean-diet",
    title: "Mediterranean diet (Representative List of the Intangible Cultural Heritage of Humanity)",
    authorOrOrg: "UNESCO",
    url: "https://ich.unesco.org/en/RL/00884",
    sourceType: "report",
    evidenceTier: 3,
  },
];

const PRED = "estruch-2018-predimed";
const UNES = "unesco-mediterranean-diet";

function med(e: Omit<DietEntrySeed, "sources"> & { src: string }): DietEntrySeed {
  const { src, ...rest } = e;
  return {
    ...rest,
    sources: [
      { slug: PRED, note: src },
      { slug: UNES, note: "UNESCO's description of the traditional pattern covers the same foods." },
    ],
  };
}

export const MORE_DIETS: DietSeed[] = [
  {
    slug: "mediterranean",
    name: "Mediterranean diet",
    tagline: "Olive oil, plants and fish, the traditional eating of Mediterranean communities",
    overview:
      "A plant-forward pattern from the traditional foods of countries around the Mediterranean. It is built on olive oil, vegetables, fruit, nuts and cereals, with a moderate amount of fish and poultry, and little red meat, processed meat or sweets. Wine in moderation, with meals, is part of the traditional pattern but is optional.",
    overviewMore:
      "There is no single official rulebook. This page follows the description used in the PREDIMED trial and UNESCO's description of the traditional pattern. Levels (Staple, Regular and so on) are our reading of those descriptions.",
    origin: "Traditional food cultures of Spain, Greece, Italy, Morocco and other Mediterranean countries.",
    fit: "partial",
    fitNote:
      "Rooted in traditional foods that UNESCO recognizes as living heritage, but it is plant-forward, with less animal food than the most animal-based traditional diets.",
    caution:
      "General information, not medical advice. Talk to a health professional before changing your diet if you have a medical condition, are pregnant, or take medicines. Alcohol is optional and not recommended for everyone.",
    status: "published",
    sortOrder: 30,
    sources: [
      { slug: PRED, note: "Describes the traditional Mediterranean diet that the trial tested." },
      { slug: UNES, note: "UNESCO's description of the traditional pattern." },
    ],
    entries: [
      med({ target: { kind: "food-group", slug: "traditional-plant-oils" }, level: "staple", note: "Olive oil is the main fat; the trial used extra-virgin olive oil.", src: "High intake of olive oil." }),
      med({ target: { kind: "food-group", slug: "vegetables" }, level: "staple", src: "High intake of vegetables." }),
      med({ target: { kind: "food-group", slug: "fruit" }, level: "staple", note: "Fresh or dried.", src: "High intake of fruit." }),
      med({ target: { kind: "food-group", slug: "nuts-seeds" }, level: "regular", src: "High intake of nuts." }),
      med({ target: { kind: "food-group", slug: "grains" }, level: "regular", note: "Cereals are part of the traditional pattern.", src: "High intake of cereals." }),
      med({ target: { kind: "food-group", slug: "seafood" }, level: "regular", note: "A moderate amount.", src: "Moderate intake of fish." }),
      med({ target: { kind: "food-group", slug: "poultry" }, level: "regular", note: "A moderate amount.", src: "Moderate intake of poultry." }),
      med({ target: { kind: "food-group", slug: "dairy" }, level: "occasional", note: "The trial describes dairy intake as low; UNESCO describes it as moderate.", src: "Low intake of dairy products." }),
      med({ target: { kind: "food-group", slug: "alcohol" }, level: "occasional", note: "Wine in moderation, with meals. Optional.", src: "Wine in moderation, consumed with meals." }),
      med({ target: { kind: "food-group", slug: "red-meat" }, level: "limited", note: "Low intake of red meat and processed meats.", src: "Low intake of red meat and processed meats." }),
      med({ target: { kind: "food-group", slug: "refined-sugar" }, level: "limited", note: "Sweets are eaten rarely.", src: "Low intake of sweets." }),
      med({ target: { kind: "food-group", slug: "processed-foods" }, level: "limited", note: "Processed meats and sweets are low.", src: "Low intake of processed meats and sweets." }),
    ],
    findings: [
      {
        kind: "benefit",
        basis: "trials",
        text: "In the PREDIMED trial, 7,447 adults aged 55 to 80 at high cardiovascular risk were followed for about 5 years. Those eating a Mediterranean diet supplemented with extra-virgin olive oil or nuts had fewer major cardiovascular events than those on a reduced-fat control diet (hazard ratios 0.69 and 0.72).",
        sources: [{ slug: PRED, note: "Republished 2018 results: primary outcome, hazard ratios and confidence intervals." }],
      },
      {
        kind: "unknown",
        basis: "trials",
        text: "The first version of the trial was retracted in 2018 because some participants were not randomized properly. The authors reanalysed the data and republished it with similar results. It tested older, high-risk adults in Spain who were given olive oil or nuts, so the results may not apply to everyone.",
        sources: [{ slug: "harvard-predimed-retraction", note: "Explains the retraction, the reanalysis and the republication." }],
      },
      {
        kind: "context",
        basis: "traditional-record",
        text: "UNESCO lists the Mediterranean diet as living cultural heritage, inscribed in 2010 for Spain, Greece, Italy and Morocco and extended in 2013 to Cyprus, Croatia and Portugal. It describes a way of eating built on olive oil, cereals, fresh or dried fruit and vegetables, with a moderate amount of fish, dairy and meat.",
        sources: [{ slug: UNES, note: "The inscription and UNESCO's description of the traditional pattern." }],
      },
      {
        kind: "unknown",
        basis: "traditional-record",
        text: "The listing honours a way of life, including shared meals, markets and seasonal rhythms, not a health outcome. It does not show that the foods alone explain how healthy people in those communities are.",
        sources: [{ slug: UNES, note: "UNESCO describes the practice as skills, knowledge, rituals and traditions around food, not only the foods." }],
      },
    ],
  },
];

export const MORE_DIET_RELATIONS: DietRelationSeed[] = [];