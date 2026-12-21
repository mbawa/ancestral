import type { DietEntrySeed, DietRelationSeed, DietSeed, DietSourceSeed } from "./diet-types";

/**
 * Bootstrap content for /diets.
 *
 * Two kinds of statement are kept apart:
 *  - entries say what the diet ITSELF prescribes (or, for diets without an official rulebook,
 *    how followers practise it). They cite the diet's own documents or a survey of followers.
 *  - findings say what research shows and what followers and traditions report. Every diet
 *    gets both blocks, with a basis badge on each finding. "Little research yet" is a finding.
 *
 * Levels (Staple / Regular / Occasional / Limit / Avoid) are our reading of the sources.
 * Sources were read before use; wording stays close to what they say.
 */

export const DIET_SOURCES: DietSourceSeed[] = [
  {
    slug: "wapf-principles-of-healthy-diets",
    title: "Timeless Principles of Healthy Traditional Diets (dietary guidelines)",
    authorOrOrg: "Weston A. Price Foundation",
    url: "https://www.westonaprice.org/health-topics/abcs-of-nutrition/principles-of-healthy-diets-2/",
    sourceType: "website",
    evidenceTier: 4,
  },
  {
    slug: "price-1939-nutrition-physical-degeneration",
    title: "Nutrition and Physical Degeneration: A Comparison of Primitive and Modern Diets and Their Effects",
    authorOrOrg: "Weston A. Price. Paul B. Hoeber",
    year: 1939,
    url: "https://archive.org/details/price-nutrition-and-physical-degeneration",
    sourceType: "book",
    evidenceTier: 3,
  },
  {
    slug: "garrison-morton-price-1939-entry",
    title: "Nutrition and physical degeneration (annotated bibliography entry with reviews)",
    authorOrOrg: "HistoryofMedicine.com (Garrison-Morton bibliography)",
    url: "https://historyofmedicine.com/id/12881",
    sourceType: "website",
    evidenceTier: 4,
  },
  {
    slug: "fda-dangers-of-raw-milk",
    title: "The Dangers of Raw Milk: Unpasteurized Milk Can Pose a Serious Health Risk",
    authorOrOrg: "U.S. Food and Drug Administration",
    url: "https://www.fda.gov/food/buy-store-serve-safe-food/dangers-raw-milk-unpasteurized-milk-can-pose-serious-health-risk",
    sourceType: "report",
    evidenceTier: 3,
  },
  {
    slug: "lennerz-2021-carnivore-survey",
    title: 'Behavioral Characteristics and Self-Reported Health Status among 2029 Adults Consuming a "Carnivore Diet"',
    authorOrOrg: "Lennerz BS, Mey JT, Henn OH, Ludwig DS. Current Developments in Nutrition",
    year: 2021,
    url: "https://pubmed.ncbi.nlm.nih.gov/34934897/",
    sourceType: "peer_reviewed",
    evidenceTier: 2,
  },
];

const WAPF = "wapf-principles-of-healthy-diets";
const CARN = "lennerz-2021-carnivore-survey";

/** Shorthand for a Wise Traditions entry: the foundation's guidelines define it. */
function wapf(e: Omit<DietEntrySeed, "sources"> & { src: string }): DietEntrySeed {
  const { src, ...rest } = e;
  return { ...rest, sources: [{ slug: WAPF, note: src }] };
}
function carn(e: Omit<DietEntrySeed, "sources"> & { src: string }): DietEntrySeed {
  const { src, ...rest } = e;
  return { ...rest, sources: [{ slug: CARN, note: src }] };
}

export const DIETS: DietSeed[] = [
  {
    slug: "wise-traditions",
    name: "Wise Traditions diet",
    tagline: "The Weston A. Price Foundation's traditional whole-food diet",
    overview:
      "Also called the Weston A. Price diet or the WAPF diet, and described in the book Nourishing Traditions. It is built on whole, unprocessed foods from healthy animals, traditional fats, and plant foods prepared the old way: soaked, sprouted or fermented. It avoids refined sugar and flour, industrial vegetable oils and heavily processed foods.",
    overviewMore:
      "The Weston A. Price Foundation (WAPF) publishes the guidelines and calls them Wise Traditions. 'WAPF' is the name of the foundation, so 'the WAPF diet' is shorthand. Levels on this page (Staple, Regular and so on) are our reading of the foundation's guidelines, which do not rank foods this way.",
    origin:
      "Based on the field observations of dentist Weston A. Price (published 1939), and promoted since the late 1990s by the Weston A. Price Foundation.",
    fit: "high",
    fitNote:
      "It is modelled on the diets of traditional peoples: whole foods from healthy animals, traditional fats, and plants that are soaked, sprouted or fermented.",
    caution:
      "Eating raw animal foods carries a risk of infection, and the foundation's own guidelines carry a precautionary note. Pregnant women, young children, older adults and people with weakened immunity are at higher risk. Talk to a health professional before changing your diet if you have a medical condition or take medicines.",
    status: "published",
    sortOrder: 10,
    sources: [
      { slug: WAPF, note: "The foundation's own dietary guidelines and principles." },
      { slug: "price-1939-nutrition-physical-degeneration", role: "context", note: "The field observations the diet is based on." },
    ],
    entries: [
      wapf({ target: { kind: "food-group", slug: "meat-poultry" }, level: "staple", prep: ["grass-fed", "pastured"], note: "Beef, lamb, game and poultry from pasture-fed animals.", src: "Eat beef, lamb, game, poultry and eggs from pasture-fed animals." }),
      wapf({ target: { kind: "food-group", slug: "organ-meats" }, level: "regular", prep: ["pastured"], note: "From pasture-fed animals.", src: "Organ meats are listed with meat among the animal foods to eat." }),
      wapf({ target: { kind: "food-group", slug: "seafood" }, level: "regular", note: "Wild fish and shellfish are preferred; factory-farmed fish is avoided.", src: "Factory-farmed eggs, meats and fish are on the avoid list; fish and shellfish are on the eat list." }),
      wapf({ target: { kind: "food-group", slug: "eggs" }, level: "regular", prep: ["pastured"], note: "From pasture-fed hens; factory-farmed eggs are avoided.", src: "Eggs from pasture-fed animals are on the eat list; factory-farmed eggs are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "dairy" }, level: "regular", prep: ["raw", "fermented", "pastured"], note: "Full-fat dairy from pasture-fed animals, raw and/or fermented where possible. Pasteurized, ultra-pasteurized, low-fat, skim and powdered milk are avoided.", src: "Full-fat dairy from pasture-fed animals, preferably raw and/or fermented; processed pasteurized milk products are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "fermented" }, level: "regular", prep: ["fermented"], note: "Lacto-fermented vegetables, fruits, beverages, dairy, meats and condiments in the daily diet.", src: "Principle: include enzyme-rich lacto-fermented foods in the daily diet." }),
      wapf({ target: { kind: "food-group", slug: "animal-fats" }, level: "regular", note: "Butter and animal fats such as tallow, lard and poultry fat.", src: "Animal fats are among the traditional fats the guidelines list." }),
      wapf({ target: { kind: "food-group", slug: "traditional-plant-oils" }, level: "regular", note: "Extra virgin olive oil, coconut and palm oils, and a small amount of expeller-pressed flax oil.", src: "Traditional plant oils such as extra virgin olive oil and tropical oils are on the eat list." }),
      wapf({ target: { kind: "food-group", slug: "vegetables" }, level: "regular", prep: ["organic"], note: "Fresh, preferably organic.", src: "Eat fresh vegetables, preferably organic." }),
      wapf({ target: { kind: "food-group", slug: "fruit" }, level: "regular", prep: ["organic"], note: "Fresh, preferably organic. Fruit juice counts as a refined sweetener.", src: "Eat fresh fruit, preferably organic; fruit juices are listed with refined sweeteners to avoid." }),
      wapf({ target: { kind: "food-group", slug: "grains" }, level: "regular", prep: ["soaked", "sprouted", "fermented"], note: "Whole grains, soaked, sprouted or naturally leavened.", src: "Principle: seeds, grains and nuts are soaked, sprouted or naturally fermented." }),
      wapf({ target: { kind: "food-group", slug: "legumes" }, level: "regular", prep: ["soaked", "sprouted"], note: "Soaked or sprouted first.", src: "Legumes are prepared by soaking or sprouting." }),
      wapf({ target: { kind: "food-group", slug: "nuts-seeds" }, level: "regular", prep: ["soaked", "sprouted"], note: "Soaked or sprouted first.", src: "Nuts and seeds are soaked, sprouted or fermented." }),
      wapf({ target: { kind: "food-group", slug: "natural-sweeteners" }, level: "occasional", note: "Raw honey, maple syrup, maple sugar and similar, in moderation.", src: "Natural sweeteners such as raw honey and maple syrup are allowed in moderation." }),
      wapf({ target: { kind: "food-group", slug: "alcohol" }, level: "limited", note: "Distilled liquors are to be avoided.", src: "Distilled liquors are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "seed-vegetable-oils" }, level: "excluded", note: "Refined liquid oils from soy, corn, safflower, canola and cottonseed, and hydrogenated fats.", src: "Refined liquid vegetable oils and hydrogenated fats are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "refined-sugar" }, level: "excluded", note: "Sugar, dextrose, glucose, high-fructose corn syrup and fruit juices.", src: "Refined sweeteners are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "refined-grains" }, level: "excluded", note: "White flour products and white rice.", src: "White flour products and white rice are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "soy-foods" }, level: "excluded", note: "Modern soy foods such as soy protein, soy milk and tofu.", src: "Modern soy foods are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "plant-milks" }, level: "excluded", note: "Imitation milk products.", src: "Imitation milk products are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "sugary-drinks" }, level: "excluded", note: "Soft drinks are listed among processed foods to avoid.", src: "Commercially processed foods including soft drinks are on the avoid list." }),
      wapf({ target: { kind: "food-group", slug: "processed-foods" }, level: "excluded", note: "Cookies, cakes, crackers, ready meals and other commercially processed foods.", src: "Highly processed and commercially processed foods are on the avoid list." }),
    ],
    findings: [
      {
        kind: "unknown",
        basis: "trials",
        text: "We did not find controlled trials of the whole diet (search, December 2026). That is a gap, not a verdict: individual parts of it, such as fermented foods or traditional fats, can be judged one at a time.",
      },
      {
        kind: "risk",
        basis: "expert-opinion",
        text: "US health agencies advise against raw milk. The FDA, citing CDC data, counts 202 outbreaks linked to raw milk from 1998 to 2018, with 2,645 illnesses and 228 hospitalizations. The foundation's own guidelines also carry a precautionary note that eating raw animal foods is dangerous.",
        sources: [
          { slug: "fda-dangers-of-raw-milk", note: "FDA page summarizing CDC outbreak data and the risks of unpasteurized milk." },
          { slug: WAPF, note: "The guidelines include a precautionary note about raw animal foods." },
        ],
      },
      {
        kind: "benefit",
        basis: "traditional-record",
        text: "Dentist Weston A. Price reported in 1939 that groups in several countries eating traditional foods had little tooth decay and good health, and that signs of degeneration appeared after they adopted modern foods such as white flour, sugar, refined oils and canned goods.",
        sources: [{ slug: "price-1939-nutrition-physical-degeneration", note: "Price's own account of his travels and photographs." }],
      },
      {
        kind: "unknown",
        basis: "traditional-record",
        text: "Reviewers have noted that Price's work was descriptive: it lacked quantitative analysis of the diets studied and did not rule out other explanations, such as malnutrition. It shows an association, not proof of cause.",
        sources: [{ slug: "garrison-morton-price-1939-entry", note: "Summarizes reviews and critiques of the 1939 book." }],
      },
    ],
  },
  {
    slug: "carnivore",
    name: "Carnivore diet",
    tagline: "Animal foods only, with most or all plant foods left out",
    overview:
      "A diet built on animal foods that excludes most or all plant foods. There is no governing body or official rulebook. This page describes the diet as it is practised by followers, using the largest published survey of people who follow it. Red meat is the centre of the diet, with eggs and dairy next.",
    overviewMore:
      "Keto, Carnivore and Animal-Based are different things. Keto is defined by macros (very low carbohydrate, high fat) and allows low-carb plants. Carnivore is defined by food origin. Animal-Based, a variant coined by one author, adds fruit and honey. Levels on this page come from how often the surveyed followers reported eating each food group.",
    origin:
      "A community-driven pattern spread through social media groups and books. Historical accounts of Arctic and nomadic peoples eating mostly animal foods are often cited by followers.",
    fit: "partial",
    fitNote:
      "It is built entirely from whole animal foods, as some Arctic and pastoral traditions were, but it leaves out the plant foods that most traditional diets also include.",
    caution:
      "Not suitable for everyone. Talk to a doctor first if you are pregnant or breastfeeding, under 18, have kidney disease, diabetes treated with medicines, high cholesterol or heart disease, or have ever had an eating disorder.",
    status: "published",
    sortOrder: 20,
    sources: [{ slug: CARN, note: "Defines the carnivore diet as animal foods excluding most or all plant foods, and describes how followers eat." }],
    entries: [
      carn({ target: { kind: "food-group", slug: "red-meat" }, level: "staple", note: "The most commonly eaten food: 85% of surveyed followers ate it daily or more often. Most chose high-fat (61%) or moderate-fat (37%) cuts, and 76% preferred it raw, rare or medium-rare.", src: "Red meat other than pork was the most commonly consumed food; 85% ate it daily or more often." }),
      carn({ target: { kind: "food-group", slug: "eggs" }, level: "regular", note: "44% of surveyed followers ate eggs daily or more often.", src: "Eggs were the second most commonly consumed food." }),
      carn({ target: { kind: "food-group", slug: "dairy" }, level: "regular", note: "72% ate dairy other than milk weekly or more often; 65% never drank milk.", src: "Dairy other than milk was eaten weekly or more often by 72%; milk was rarely drunk." }),
      carn({ target: { kind: "food-group", slug: "organ-meats" }, level: "occasional", note: "42% ate organ meat weekly or more often; 20% never did.", src: "Organ meat was eaten weekly or more often by 42%." }),
      carn({ target: { kind: "food-group", slug: "poultry" }, level: "occasional", note: "Eaten less often than red meat, eggs and dairy.", src: "Pork, poultry and seafood were less frequently eaten." }),
      carn({ target: { kind: "food-group", slug: "seafood" }, level: "occasional", note: "Eaten less often than red meat, eggs and dairy.", src: "Pork, poultry and seafood were less frequently eaten." }),
      carn({ target: { kind: "food-group", slug: "coffee-tea" }, level: "regular", note: "More than half of surveyed followers drank coffee at least daily.", src: "More than 50% of participants drank coffee at least daily." }),
      carn({ target: { kind: "food-group", slug: "alcohol" }, level: "limited", note: "63% drank alcohol less than once a month or never.", src: "Alcohol was rarely consumed." }),
      carn({ target: { kind: "food-group", slug: "vegetables" }, level: "excluded", note: "69% never ate non-starchy vegetables and 74% never ate starchy ones; under 10% ate them more than monthly.", src: "Less than 10% consumed vegetables more often than once monthly." }),
      carn({ target: { kind: "food-group", slug: "fruit" }, level: "excluded", note: "66% never ate fruit; under 10% ate it more than monthly.", src: "Less than 10% consumed fruit more often than once monthly." }),
      carn({ target: { kind: "food-group", slug: "grains" }, level: "excluded", note: "79% never ate grains.", src: "Less than 10% consumed grains more often than once monthly." }),
      carn({ target: { kind: "food-group", slug: "legumes" }, level: "excluded", note: "89% never ate legumes.", src: "Legumes were almost never eaten." }),
      carn({ target: { kind: "food-group", slug: "nuts-seeds" }, level: "excluded", note: "64% never ate nuts.", src: "Nuts were rarely eaten." }),
      carn({ target: { kind: "food-group", slug: "refined-sugar" }, level: "excluded", note: "78% never used sugar.", src: "Sugar was rarely used." }),
      carn({ target: { kind: "food-group", slug: "natural-sweeteners" }, level: "excluded", note: "74% never used honey.", src: "Honey was rarely used." }),
    ],
    findings: [
      {
        kind: "unknown",
        basis: "trials",
        text: "We did not find controlled trials of a carnivore diet (search, December 2026). The authors of the largest survey describe modern research on an animal-based diet as sparse, with the evidence base made up of historical accounts, case studies and surveys.",
        sources: [{ slug: CARN, note: "Introduction: what evidence exists for sustained carnivore diets, and that modern research is sparse." }],
      },
      {
        kind: "risk",
        basis: "expert-opinion",
        text: "Mainstream dietary guidance recommends variety from plant and animal foods. Diets high in animal foods have been discouraged for their saturated fat and low fiber and plant compounds. Nutrients usually supplied by plants or fortified foods, such as vitamin C, and calcium without dairy, may be low. Whether this causes problems over many years is not known.",
        sources: [{ slug: CARN, note: "Introduction and discussion summarize the usual concerns and say long-term effects need study." }],
      },
      {
        kind: "benefit",
        basis: "follower-survey",
        text: "In a 2020 survey of 2,029 adults who had followed the diet for at least 6 months, 95% reported satisfaction and improved overall health, median BMI fell from 27.2 to 24.3, and each adverse symptom was reported by 5.5% or fewer.",
        sources: [{ slug: CARN, note: "Abstract results: satisfaction and health improvements (95%), BMI change, adverse symptoms under 1% to 5.5%." }],
      },
      {
        kind: "risk",
        basis: "follower-survey",
        text: "In the same survey, LDL cholesterol was markedly elevated (median 172 mg/dL, up from 126 before the diet), while HDL and triglycerides were in an optimal range. The authors say it is unclear whether the benefits outweigh any added risk from high LDL.",
        sources: [{ slug: CARN, note: "Table 4 and discussion: lipid changes among respondents who reported them." }],
      },
      {
        kind: "unknown",
        basis: "follower-survey",
        text: "The survey's authors stress its limits: the data are self-reported, people were recruited from carnivore social media groups, and those who did badly may have stopped the diet and not responded. The survey cannot show that the diet caused the reported changes.",
        sources: [{ slug: CARN, note: "Discussion: design limitations and selection bias." }],
      },
    ],
  },
];

export const DIET_RELATIONS: DietRelationSeed[] = [
  {
    from: "wise-traditions",
    to: "carnivore",
    kind: "contrast",
    note: "Both centre on animal foods, but Wise Traditions includes soaked and fermented plant foods and traditional fats, while carnivore leaves out most or all plants.",
  },
  {
    from: "carnivore",
    to: "wise-traditions",
    kind: "contrast",
    note: "Both centre on animal foods, but Wise Traditions includes soaked and fermented plant foods and traditional fats, while carnivore leaves out most or all plants.",
  },
];