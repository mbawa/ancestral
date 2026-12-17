import type { GoalSeed, GoalSourceSeed } from "./goal-types";

/**
 * Bootstrap content for /goals.
 *
 * Rules: an entry is only published if every claim in it is backed by a source
 * that was read and checked. Summaries say what the source says, in plain words,
 * and evidence levels are honest (a single small lab study is "limited").
 * Sources already created by the activities seed (CDC sleep, WHO UV, WHO tobacco,
 * WHO physical activity) are reused by slug.
 *
 * Hairmaxxing is created on hold with no entries: natural-habit evidence for hair
 * is thin and the proven treatments are medical. It stays hidden until sourced.
 */

export const GOAL_SOURCES: GoalSourceSeed[] = [
  {
    slug: "hughes-2013-sunscreen-skin-aging",
    title: "Sunscreen and prevention of skin aging: a randomized trial",
    authorOrOrg: "Hughes MCB, Williams GM, Baker P, Green AC. Annals of Internal Medicine",
    year: 2013,
    url: "https://pubmed.ncbi.nlm.nih.gov/23732711/",
    sourceType: "peer_reviewed",
    evidenceTier: 2,
  },
  {
    slug: "axelsson-2010-beauty-sleep",
    title: "Beauty sleep: experimental study on the perceived health and attractiveness of sleep deprived people",
    authorOrOrg: "Axelsson J, Sundelin T, Ingre M, Van Someren EJW, Olsson A, Lekander M. BMJ",
    year: 2010,
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3001961",
    sourceType: "peer_reviewed",
    evidenceTier: 2,
  },
  {
    slug: "koh-2002-smoking-facial-wrinkling",
    title: "Cigarette smoking associated with premature facial wrinkling: image analysis of facial skin replicas",
    authorOrOrg: "Koh JS, Kang H, Choi SW, Kim HO. International Journal of Dermatology",
    year: 2002,
    url: "https://pubmed.ncbi.nlm.nih.gov/11895509/",
    sourceType: "peer_reviewed",
    evidenceTier: 2,
  },
];

export const GOALS: GoalSeed[] = [
  {
    slug: "looksmaxxing",
    name: "Looksmaxxing",
    tagline: "Habits linked to healthier-looking skin and a well-rested look",
    overview:
      "Looksmaxxing is the internet name for improving how you look. Genetics, age and lighting matter most, and no habit guarantees a visible change. This page lists only habits with published evidence, mostly about protecting your skin and sleeping enough, and says how strong that evidence is.",
    caution:
      "General information, not medical or dermatology advice. See a doctor or dermatologist for skin problems, and ask for help if worries about your appearance get in the way of daily life.",
    status: "published",
    sortOrder: 0,
    entries: [
      {
        target: { kind: "activity", slug: "daily-sunscreen-use" },
        action: "start",
        summary:
          "In a 4.5-year randomized trial of 903 Australian adults under 55, people told to use sunscreen every day showed 24% less skin aging than people who used it as they chose.",
        tag: "Slows visible skin aging",
        question: "Do you put on sunscreen every day?",
        evidenceLevel: "strong",
        impact: "high",
        frequency: { amount: 1, unit: "times", period: "day", note: "Apply to exposed skin and reapply after sweating or swimming." },
        sources: [
          {
            slug: "hughes-2013-sunscreen-skin-aging",
            note: "Daily sunscreen group had 24% less skin aging after 4.5 years than the discretionary group (relative odds 0.76, 95% CI 0.59 to 0.98).",
          },
          {
            slug: "who-ultraviolet-radiation-fact-sheet",
            note: "WHO lists premature skin aging among the chronic effects of UV and recommends broad-spectrum sunscreen on skin that clothes cannot cover.",
          },
        ],
      },
      {
        target: { kind: "activity", slug: "sunning" },
        action: "reduce",
        labelOverride: "Limit midday sun",
        summary:
          "WHO lists premature skin aging, with loss of skin elasticity at a young age, among the chronic effects of UV exposure, and advises limiting time in the midday sun.",
        tag: "Limit midday sun",
        question: "Do you spend a lot of time in strong midday sun without cover?",
        evidenceLevel: "strong",
        impact: "high",
        caution: "Some UV exposure is needed for vitamin D. The advice is to limit excess, not to avoid daylight.",
        sources: [
          {
            slug: "who-ultraviolet-radiation-fact-sheet",
            note: "WHO: chronic UV effects include premature skin aging; protective measures include limiting time in the midday sun.",
          },
        ],
      },
      {
        target: { kind: "item-group", slug: "sun-protection-gear" },
        action: "start",
        summary:
          "WHO recommends a broad-brimmed hat, wraparound sunglasses and broad-spectrum sunscreen, and says seeking shade and wearing clothes protect best.",
        tag: "Hat, sunglasses, sunscreen",
        question: "Do you wear a hat, sunglasses or sunscreen in strong sun?",
        evidenceLevel: "strong",
        impact: "medium",
        sources: [
          {
            slug: "who-ultraviolet-radiation-fact-sheet",
            note: "WHO protective measures: broad-brimmed hat, wraparound sunglasses with 99 to 100% UV-A and UV-B protection, broad-spectrum sunscreen, shade and clothing.",
          },
        ],
      },
      {
        target: { kind: "activity", slug: "smoking" },
        action: "stop",
        summary:
          "In a study of 350 adults, current smokers had about 2.7 times the risk of moderate to severe facial wrinkling compared with non-smokers, after adjusting for age group.",
        tag: "Smoking ages skin earlier",
        question: "Do you smoke tobacco?",
        evidenceLevel: "moderate",
        impact: "high",
        caution: "This was a cross-sectional study, so it shows an association, not proof of cause. If you want to quit, ask a doctor or pharmacist about support.",
        sources: [
          {
            slug: "koh-2002-smoking-facial-wrinkling",
            note: "123 non-smokers, 160 current smokers and 67 past smokers aged 20 to 69; current smokers had more facial wrinkling.",
          },
          {
            slug: "who-tobacco-fact-sheet",
            stance: "context",
            note: "WHO: all forms of tobacco use are harmful and no level of exposure is safe.",
          },
        ],
      },
      {
        target: { kind: "activity", slug: "getting-enough-sleep" },
        action: "increase",
        summary:
          "In a Swedish lab study of 23 adults, photos taken after sleep deprivation were rated as less healthy, less attractive and more tired than photos taken after normal sleep.",
        tag: "Rested faces look healthier",
        question: "Do you usually sleep 7 hours or more?",
        evidenceLevel: "limited",
        impact: "medium",
        frequency: { amount: 7, unit: "hours", period: "day", note: "CDC: at least 7 hours for adults aged 18 to 60." },
        caution: "The study used a night of severe sleep loss, so the effect of ordinary short nights is not known.",
        sources: [
          {
            slug: "axelsson-2010-beauty-sleep",
            note: "23 healthy adults aged 18 to 31, photographed after normal sleep and after sleep deprivation, rated by 65 observers.",
          },
          {
            slug: "cdc-about-sleep",
            stance: "context",
            note: "CDC recommends 7 or more hours of sleep for adults aged 18 to 60.",
          },
        ],
      },
    ],
  },
  {
    slug: "better-sleep",
    name: "Better Sleep",
    tagline: "Everyday habits that help you get enough good-quality sleep",
    overview:
      "Most adults need 7 or more hours of sleep a night, and the amount changes with age. The habits below come from CDC guidance on sleep. They are things you control during the day and in the hour before bed. None of them treats a sleep disorder.",
    caution:
      "If you regularly have trouble sleeping, or snore loudly and feel tired in the day, talk to a healthcare provider. General information, not medical advice.",
    status: "published",
    sortOrder: 1,
    entries: [
      {
        target: { kind: "activity", slug: "getting-enough-sleep" },
        action: "increase",
        summary: "CDC recommends that adults aged 18 to 60 get at least 7 hours of sleep a night. The amount needed changes with age.",
        tag: "Aim for 7+ hours",
        question: "Do you usually sleep 7 hours or more a night?",
        evidenceLevel: "strong",
        impact: "high",
        frequency: { amount: 7, unit: "hours", period: "day", note: "Adults 61 to 64: 7 to 9 hours. 65 and older: 7 to 8 hours." },
        sources: [
          { slug: "cdc-about-sleep", note: "CDC age table: adults 18 to 60 need 7 or more hours; 61 to 64 need 7 to 9; 65 and older need 7 to 8." },
        ],
      },
      {
        target: { kind: "activity", slug: "consistent-sleep-schedule" },
        action: "start",
        summary: "CDC lists going to bed and getting up at the same time every day among habits that can improve sleep.",
        tag: "Same bedtime and wake time",
        question: "Do you go to bed and get up at about the same time every day?",
        evidenceLevel: "moderate",
        impact: "high",
        sources: [{ slug: "cdc-about-sleep", note: "First habit in CDC's list of habits that can improve sleep." }],
      },
      {
        target: { kind: "activity", slug: "late-night-screen-use" },
        action: "stop",
        labelOverride: "Screens off 30 minutes before bed",
        summary: "CDC advises turning off electronic devices at least 30 minutes before bedtime.",
        tag: "Devices off 30 minutes before bed",
        question: "Do you use a phone, tablet or TV in the 30 minutes before bed?",
        evidenceLevel: "moderate",
        impact: "medium",
        sources: [{ slug: "cdc-about-sleep", note: "CDC lists turning off electronic devices at least 30 minutes before bedtime." }],
      },
      {
        target: { kind: "activity", slug: "caffeine-late-in-day" },
        action: "reduce",
        summary: "CDC advises avoiding caffeine in the afternoon or evening.",
        tag: "No caffeine afternoon or evening",
        question: "Do you drink caffeine in the afternoon or evening?",
        evidenceLevel: "moderate",
        impact: "medium",
        sources: [{ slug: "cdc-about-sleep", note: "CDC lists avoiding caffeine in the afternoon or evening." }],
      },
      {
        target: { kind: "activity", slug: "alcohol-drinking" },
        action: "reduce",
        labelOverride: "Alcohol before bed",
        summary: "CDC advises avoiding alcohol before bedtime.",
        tag: "Avoid alcohol before bed",
        question: "Do you drink alcohol in the evening?",
        evidenceLevel: "moderate",
        impact: "medium",
        sources: [{ slug: "cdc-about-sleep", note: "CDC lists avoiding large meals and alcohol before bedtime." }],
      },
      {
        target: { kind: "activity", slug: "late-night-eating" },
        action: "reduce",
        summary: "CDC advises avoiding large meals before bedtime.",
        tag: "Avoid large meals before bed",
        question: "Do you eat a large meal shortly before bed?",
        evidenceLevel: "moderate",
        impact: "medium",
        sources: [{ slug: "cdc-about-sleep", note: "CDC lists avoiding large meals and alcohol before bedtime." }],
      },
      {
        target: { kind: "activity", slug: "walking" },
        action: "start",
        labelOverride: "Regular exercise, such as walking",
        summary: "CDC lists exercising regularly among habits that can improve sleep. WHO's target for adults is 150 to 300 minutes of moderate activity a week, and brisk walking counts.",
        tag: "Exercise regularly",
        question: "Do you walk or exercise on most days?",
        evidenceLevel: "moderate",
        impact: "medium",
        frequency: { amount: 150, unit: "minutes", period: "week", note: "WHO's minimum target for moderate activity; 150 to 300 minutes." },
        sources: [
          { slug: "cdc-about-sleep", note: "CDC lists exercising regularly and keeping a healthy diet among habits that can improve sleep." },
          { slug: "who-physical-activity-fact-sheet", stance: "context", note: "WHO: adults should do 150 to 300 minutes of moderate-intensity activity a week." },
        ],
      },
    ],
  },
  {
    slug: "hairmaxxing",
    name: "Hairmaxxing",
    tagline: "On hold until its claims are sourced",
    overview:
      "This goal is not published yet. The best-proven treatments for hair loss are medical, so it will be written with that in mind, and only habits with published evidence will be listed.",
    caution: "Talk to a doctor or dermatologist about hair loss.",
    status: "hold",
    sortOrder: 2,
    entries: [],
  },
];