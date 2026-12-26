import type { DietEntrySeed, DietRelationSeed, DietSeed, DietSourceSeed } from "./diet-types";

/** Paleo diet. Defined by the Mayo Clinic's plain description; research and traditional records kept separate. */

export const PALEO_SOURCES: DietSourceSeed[] = [
  {
    slug: "mayo-paleo-diet",
    title: "Paleo diet: What is it and why is it so popular?",
    authorOrOrg: "Mayo Clinic Staff",
    year: 2024,
    url: "https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/paleo-diet/art-20111182",
    sourceType: "report",
    evidenceTier: 3,
  },
  {
    slug: "manheimer-2015-paleo-review",
    title: "Paleolithic nutrition for metabolic syndrome: systematic review and meta-analysis",
    authorOrOrg: "Manheimer EW, et al. American Journal of Clinical Nutrition",
    year: 2015,
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4588744",
    sourceType: "review",
    evidenceTier: 3,
  },
  {
    slug: "cordain-2000-hunter-gatherer-diets",
    title: "Plant-animal subsistence ratios and macronutrient energy estimations in worldwide hunter-gatherer diets",
    authorOrOrg: "Cordain L, Miller JB, Eaton SB, Mann N, Holt SHA, Speth JD. American Journal of Clinical Nutrition",
    year: 2000,
    url: "https://pubmed.ncbi.nlm.nih.gov/10702160/",
    sourceType: "peer_reviewed",
    evidenceTier: 2,
  },
  {
    slug: "strohle-hahn-2011-hunter-gatherer-carbs",
    title: "Diets of modern hunter-gatherers vary substantially in their carbohydrate content depending on ecoenvironments: results from an ethnographic analysis",
    authorOrOrg: "Ströhle A, Hahn A. Nutrition Research",
    year: 2011,
    url: "https://pubmed.ncbi.nlm.nih.gov/21745624/",
    sourceType: "peer_reviewed",
    evidenceTier: 2,
  },
];

const MAYO = "mayo-paleo-diet";

function paleo(e: Omit<DietEntrySeed, "sources"> & { src: string }): DietEntrySeed {
  const { src, ...rest } = e;
  return { ...rest, sources: [{ slug: MAYO, note: src }] };
}

export const PALEO_DIETS: DietSeed[] = [
  {
    slug: "paleo",
    name: "Paleo diet",
    tagline: "Eating modelled on what early humans might have eaten",
    overview:
      "Also called the Paleolithic, Stone Age, hunter-gatherer or caveman diet. It includes fruits, vegetables, lean meats, fish, eggs, nuts and seeds, the foods people could get by hunting and gathering. It leaves out foods that became common with small-scale farming about 10,000 years ago: grains, legumes and dairy, as well as refined sugar and highly processed foods.",
    overviewMore:
      "Recommendations vary among paleo diets promoted in books and online. This page follows the Mayo Clinic's description. Levels (Staple, Regular and so on) are our reading of it.",
    origin:
      "A modern eating plan modelled on foods humans might have eaten during the Paleolithic Era, which ran from about 2.5 million to 10,000 years ago.",
    fit: "partial",
    fitNote:
      "It is modelled on pre-agricultural eating, but it leaves out grains, legumes and dairy that many traditional diets include.",
    caution:
      "General information, not medical advice. Because the diet leaves out grains, legumes and dairy, planning matters for fiber, calcium and other nutrients. Talk to a health professional first if you are pregnant, under 18, have a medical condition or take medicines.",
    status: "published",
    sortOrder: 40,
    sources: [{ slug: MAYO, note: "Describes what the diet includes and leaves out, and the research on it." }],
    entries: [
      paleo({ target: { kind: "food-group", slug: "meat-poultry" }, level: "staple", prep: ["grass-fed"], note: "Lean meats, especially from grass-fed animals or wild game.", src: "Lean meats, especially grass-fed animals or wild game, are on the eat list." }),
      paleo({ target: { kind: "food-group", slug: "seafood" }, level: "regular", note: "Especially fish rich in omega-3 fats, such as salmon, mackerel and albacore tuna.", src: "Fish, especially those rich in omega-3 fatty acids, are on the eat list." }),
      paleo({ target: { kind: "food-group", slug: "eggs" }, level: "regular", src: "Eggs are on the eat list." }),
      paleo({ target: { kind: "food-group", slug: "vegetables" }, level: "staple", note: "Starchy vegetables are avoided.", src: "Vegetables are on the eat list." }),
      paleo({ target: { kind: "food-group", slug: "fruit" }, level: "staple", src: "Fruits are on the eat list." }),
      paleo({ target: { kind: "food-group", slug: "nuts-seeds" }, level: "regular", src: "Nuts and seeds are on the eat list." }),
      paleo({ target: { kind: "food-group", slug: "traditional-plant-oils" }, level: "regular", note: "Oils from fruits and nuts, such as olive oil or walnut oil.", src: "Oils from fruits and nuts, such as olive oil or walnut oil, are on the eat list." }),
      paleo({ target: { kind: "food-group", slug: "starchy-vegetables" }, level: "excluded", note: "Corn, jicama, peas and white potatoes. Recommendations vary among paleo diets.", src: "Starchy vegetables such as corn, jicama, peas and white potatoes are on the avoid list." }),
      paleo({ target: { kind: "food-group", slug: "grains" }, level: "excluded", note: "Wheat, oats, barley and other grains.", src: "Grains such as wheat, oats and barley are on the avoid list." }),
      paleo({ target: { kind: "food-group", slug: "legumes" }, level: "excluded", note: "Beans, lentils and peanuts.", src: "Legumes such as beans, lentils and peanuts are on the avoid list." }),
      paleo({ target: { kind: "food-group", slug: "dairy" }, level: "excluded", note: "Milk, cheese and other dairy.", src: "Dairy products such as milk and cheese are on the avoid list." }),
      paleo({ target: { kind: "food-group", slug: "refined-sugar" }, level: "excluded", note: "Refined and added sugar.", src: "Refined and added sugar are on the avoid list." }),
      paleo({ target: { kind: "food-group", slug: "processed-foods" }, level: "excluded", note: "Highly processed foods such as chips or cookies.", src: "Highly processed foods such as chips or cookies are on the avoid list." }),
    ],
    findings: [
      {
        kind: "benefit",
        basis: "trials",
        text: "A 2015 systematic review of 4 small randomized trials (159 people in total) found greater short-term improvements on a paleolithic diet than on control diets in waist size, triglycerides, blood pressure, HDL cholesterol and fasting blood sugar. The authors say more evaluations are warranted.",
        sources: [{ slug: "manheimer-2015-paleo-review", note: "Systematic review and meta-analysis of randomized trials in people with metabolic syndrome components." }],
      },
      {
        kind: "unknown",
        basis: "trials",
        text: "The Mayo Clinic notes that most studies of paleo diets were small and lasted from a few weeks to a few months, and that the diet is defined differently from study to study. There are no long-term clinical studies of its benefits and risks.",
        sources: [{ slug: MAYO, note: "Results and bottom-line sections." }],
      },
      {
        kind: "risk",
        basis: "expert-opinion",
        text: "The Mayo Clinic's main concern is the lack of whole grains, legumes and dairy, which are good sources of fiber, vitamins, protein and calcium, so you may not get all recommended nutrients. Foods such as wild game, grass-fed meat and nuts can also cost more.",
        sources: [{ slug: MAYO, note: "Questions about paleo diets: concerns about nutrition and cost." }],
      },
      {
        kind: "context",
        basis: "traditional-record",
        text: "An analysis of anthropological records of hunter-gatherer societies around the world found that in most of the societies recorded, animal foods supplied more than half of subsistence.",
        sources: [{ slug: "cordain-2000-hunter-gatherer-diets", note: "Ethnographic analysis of plant versus animal subsistence ratios in hunter-gatherer societies." }],
      },
      {
        kind: "unknown",
        basis: "traditional-record",
        text: "A later ethnographic analysis found that the share of carbohydrate in hunter-gatherer diets varied substantially with the environment, so there is no single ancestral diet to copy.",
        sources: [{ slug: "strohle-hahn-2011-hunter-gatherer-carbs", note: "Carbohydrate content of modern hunter-gatherer diets by ecoenvironment." }],
      },
      {
        kind: "unknown",
        basis: "traditional-record",
        text: "Archaeologists have found grain-grinding tools at 30,000-year-old sites, and wild grains in the dental remains of Paleolithic humans and Neanderthals, so people ate grains before farming.",
        sources: [{ slug: MAYO, note: "Questions about the paleo diet theory." }],
      },
    ],
  },
];

export const PALEO_RELATIONS: DietRelationSeed[] = [
  { from: "paleo", to: "wise-traditions", kind: "contrast", note: "Both reject processed foods and refined sugar. Wise Traditions includes soaked grains and legumes and raw dairy; Paleo leaves out grains, legumes and dairy." },
  { from: "wise-traditions", to: "paleo", kind: "contrast", note: "Both reject processed foods and refined sugar. Wise Traditions includes soaked grains and legumes and raw dairy; Paleo leaves out grains, legumes and dairy." },
  { from: "paleo", to: "mediterranean", kind: "contrast", note: "Both centre on vegetables, fruit, nuts, fish and olive oil. Mediterranean includes cereals and some dairy; Paleo leaves them out." },
  { from: "mediterranean", to: "paleo", kind: "contrast", note: "Both centre on vegetables, fruit, nuts, fish and olive oil. Mediterranean includes cereals and some dairy; Paleo leaves them out." },
];