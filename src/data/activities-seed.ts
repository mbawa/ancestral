import type { ActivityGroupSeed, ActivityRelationSeed, ActivitySeed, ActivitySourceSeed } from "./activity-types";

/**
 * Bootstrap content for /activities.
 *
 * Wording rules: describe the practice, how to begin and what to watch out for;
 * separate what is established from what is debated; no medical outcomes.
 * Only the sources in ACTIVITY_SOURCES are real and verified; everything else
 * is covered by the "sources pending" placeholder until a real source is attached.
 * Entries on adult content are intentionally NOT seeded yet (hold until sourced).
 *
 * Group names are written to read well after Start / Stop / More / Less.
 */

export const ACTIVITIES_PLACEHOLDER_SOURCE_SLUG = "activities-sources-pending";

export const ACTIVITY_SOURCES: ActivitySourceSeed[] = [
  {
    slug: ACTIVITIES_PLACEHOLDER_SOURCE_SLUG,
    title: "Sources pending (prototype activity text)",
    authorOrOrg: "Ancestral (internal)",
    sourceType: "internal_placeholder",
    evidenceTier: 9,
    notes:
      "This description is a plain-language summary written for the prototype. Statements on this page are not yet linked to published sources.",
  },
  {
    slug: "who-physical-activity-fact-sheet",
    title: "Physical activity (fact sheet)",
    authorOrOrg: "World Health Organization",
    url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity",
    sourceType: "report",
    evidenceTier: 3,
  },
  {
    slug: "cdc-about-sleep",
    title: "About Sleep",
    authorOrOrg: "U.S. Centers for Disease Control and Prevention",
    url: "https://www.cdc.gov/sleep/about/index.html",
    sourceType: "report",
    evidenceTier: 3,
  },
  {
    slug: "who-ultraviolet-radiation-fact-sheet",
    title: "Ultraviolet radiation (fact sheet)",
    authorOrOrg: "World Health Organization",
    year: 2022,
    url: "https://www.who.int/news-room/fact-sheets/detail/ultraviolet-radiation",
    sourceType: "report",
    evidenceTier: 3,
  },
  {
    slug: "who-tobacco-fact-sheet",
    title: "Tobacco (fact sheet)",
    authorOrOrg: "World Health Organization",
    url: "https://www.who.int/news-room/fact-sheets/detail/tobacco",
    sourceType: "report",
    evidenceTier: 3,
  },
];

// Parents first. Top-level groups are not browse groups; the browse families sit under them.
export const ACTIVITY_GROUPS: ActivityGroupSeed[] = [
  { slug: "outdoors-nature", name: "Outdoors & nature", parent: null, kind: "family" },
  {
    slug: "sun-light-habits",
    name: "Sun & light habits",
    description: "How and when you get daylight, and how you handle light in the evening.",
    parent: "outdoors-nature",
    kind: "family",
    browse: true,
  },
  {
    slug: "outdoor-adventures",
    name: "Outdoor adventures",
    description: "Hiking, fishing, surfing, climbing and other activities done outside.",
    parent: "outdoors-nature",
    kind: "family",
    browse: true,
  },
  {
    slug: "nature-contact",
    name: "Nature contact",
    description: "Time spent in direct, unhurried contact with soil, plants, trees and ground.",
    parent: "outdoors-nature",
    kind: "family",
    browse: true,
  },
  { slug: "movement-training", name: "Movement & training", parent: null, kind: "family" },
  {
    slug: "strength-power-training",
    name: "Strength & power training",
    description: "Lifting, sprinting, carrying and bodyweight work that build muscle and power.",
    parent: "movement-training",
    kind: "family",
    browse: true,
  },
  {
    slug: "everyday-movement",
    name: "Everyday movement",
    description: "Walking, standing, stretching and the small movement habits through the day.",
    parent: "movement-training",
    kind: "family",
    browse: true,
  },
  {
    slug: "heat-cold-exposure",
    name: "Heat & cold exposure",
    description: "Deliberate use of heat (sauna) or cold (cold water).",
    parent: "movement-training",
    kind: "family",
    browse: true,
  },
  { slug: "daily-habits", name: "Daily habits", parent: null, kind: "family" },
  {
    slug: "eating-patterns",
    name: "Eating patterns",
    description: "When you eat, not what you eat: fasting windows and late meals.",
    parent: "daily-habits",
    kind: "family",
    browse: true,
  },
  {
    slug: "sleep-recovery",
    name: "Sleep & recovery habits",
    description: "Habits that shape how much and how well you sleep.",
    parent: "daily-habits",
    kind: "family",
    browse: true,
  },
  {
    slug: "screen-digital-habits",
    name: "Screen & digital habits",
    description: "How, when and how much you use phones, computers and social media.",
    parent: "daily-habits",
    kind: "family",
    browse: true,
  },
  {
    slug: "smoking-alcohol-substances",
    name: "Smoking, alcohol & substances",
    description: "Tobacco, nicotine, alcohol and caffeine habits, described plainly and clinically.",
    parent: "daily-habits",
    kind: "family",
    browse: true,
  },
  {
    slug: "grooming-skin-routines",
    name: "Grooming & skin routines",
    description: "Everyday care routines for skin and scalp.",
    parent: "daily-habits",
    kind: "family",
    browse: true,
  },
  { slug: "traditional-practices", name: "Traditional practices", parent: null, kind: "tag" },
  { slug: "no-equipment-habits", name: "No-equipment habits", parent: null, kind: "tag" },
];

export const ACTIVITIES: ActivitySeed[] = [
  // ---- Sun & light habits ----------------------------------------------------------------
  {
    slug: "sunning",
    name: "Sunning",
    tagline: "Short, careful time in direct sunlight",
    overview:
      "Spending a short time with skin exposed to direct sun. WHO says a certain amount of UV exposure is beneficial, in particular for vitamin D, and also that UV from the sun is the main cause of skin cancers. Sun protection is recommended when the UV index is 3 or above, and time in the midday sun (10 a.m. to 4 p.m.) should be limited.",
    howToStart:
      "Check the UV index first. Start with a few minutes in the early morning or late afternoon, keep your face shaded, and go indoors or cover up well before your skin turns pink.",
    safetyNote:
      "Never stay in the sun long enough to burn. Fair skin burns faster, but anyone can burn. Check with a doctor if you have a history of skin cancer, take medicines that make skin sun-sensitive, or have a condition affected by sun.",
    role: "contested",
    groups: ["sun-light-habits", "no-equipment-habits"],
    sources: [
      {
        slug: "who-ultraviolet-radiation-fact-sheet",
        note: "WHO: some UV exposure is beneficial for vitamin D, UV is the main cause of skin cancer, and protection is recommended at UV index 3 and above.",
      },
    ],
  },
  {
    slug: "sunrise-walk",
    name: "Sunrise walk",
    tagline: "A walk outside soon after the sun comes up",
    overview:
      "Walking outdoors in the first hour or two after sunrise. Morning light is commonly used to anchor the daily body clock, and early sun is milder, with a much lower UV level than midday. It also counts toward everyday movement.",
    howToStart:
      "Pick a safe route near home, walk 10 to 20 minutes at an easy pace, and keep it at roughly the same time each day.",
    role: "hero",
    groups: ["sun-light-habits", "no-equipment-habits"],
  },
  {
    slug: "evening-light-dimming",
    name: "Dimming lights in the evening",
    tagline: "Lower the lights as bedtime gets closer",
    overview:
      "Using softer, lower, warmer lighting in the last hours before bed instead of bright overhead light. The CDC advises turning off electronic devices at least 30 minutes before bedtime and keeping the bedroom quiet and cool.",
    howToStart:
      "An hour before bed, switch off bright ceiling lights, use a lamp, and put screens away or turn them down.",
    role: "baseline",
    groups: ["sun-light-habits", "no-equipment-habits"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC lists turning off electronic devices at least 30 minutes before bed among habits that can improve sleep.",
      },
    ],
  },

  // ---- Outdoor adventures -----------------------------------------------------------------
  {
    slug: "hiking",
    name: "Hiking",
    tagline: "Walking on trails and uneven ground",
    overview:
      "Walking on trails, hills or uneven ground, from an hour-long local route to full-day mountain trips. It adds time outdoors and a steady, moderate to vigorous workout. WHO's target for adults is 150 to 300 minutes of moderate activity a week, and hiking can count toward it.",
    howToStart:
      "Start with a short, well-marked trail, wear shoes with grip, carry water, tell someone your route, and build distance slowly.",
    safetyNote:
      "Check weather and daylight, carry water and a phone, and know your route. Take extra care on steep, wet or remote ground.",
    role: "hero",
    groups: ["outdoor-adventures"],
    sources: [
      {
        slug: "who-physical-activity-fact-sheet",
        note: "WHO's weekly activity targets for adults, which hiking can count toward.",
      },
    ],
  },
  {
    slug: "fishing",
    name: "Fishing",
    tagline: "A patient, traditional way to spend time by the water",
    overview:
      "Catching fish from a river, lake, sea or pond, with a rod, net or line. It is a long-standing way to gather food and spend slow time outdoors. It is usually low in physical effort, and outdoor time brings sun exposure like any other.",
    howToStart: "Go with someone experienced, learn the local rules, and begin with simple gear from a bank or pier.",
    safetyNote: "Wear sun protection and a life jacket near deep or fast water. Follow local fishing rules.",
    role: "hero",
    groups: ["outdoor-adventures", "traditional-practices"],
  },
  {
    slug: "surfing",
    name: "Surfing",
    tagline: "Riding waves, with sea, sun and a lot of paddling",
    overview:
      "Riding ocean waves on a board. It combines paddling, balance and time in the sun and sea. It has a steep learning curve and real risks from waves, currents and the board itself.",
    howToStart: "Take lessons from a qualified instructor on a beginner beach with gentle waves.",
    safetyNote: "Learn to read currents and beach conditions, never surf alone as a beginner, and use sun protection.",
    role: "hero",
    groups: ["outdoor-adventures"],
  },
  {
    slug: "rock-climbing",
    name: "Rock climbing",
    tagline: "Pulling and problem-solving on rock or indoor walls",
    overview:
      "Climbing on natural rock or indoor walls using hands, feet and technique. It builds grip, pulling strength and focus. Indoor gyms are the easiest way to begin, and the sport has a real injury risk if done carelessly.",
    howToStart: "Begin at an indoor gym with an induction course, shoe rental and a qualified instructor.",
    safetyNote: "Use proper safety gear and a trained partner for roped climbing. Learn the technique before climbing outdoors.",
    role: "hero",
    groups: ["outdoor-adventures"],
  },

  // ---- Nature contact ------------------------------------------------------------------------
  {
    slug: "grounding",
    name: "Grounding",
    tagline: "Standing or sitting barefoot on soil, grass or sand",
    overview:
      "Standing, walking or sitting with bare skin in direct contact with the ground, such as soil, grass or sand. This page describes the practice only. Claims about health effects are not firmly established and are not made here.",
    howToStart: "Choose a clean, safe patch of grass, soil or sand, and spend a few relaxed minutes barefoot.",
    safetyNote: "Watch for glass, sharp objects, hot ground and animals. People with reduced foot sensation should check with a doctor first.",
    role: "contested",
    groups: ["nature-contact", "no-equipment-habits"],
  },
  {
    slug: "barefoot-walking",
    name: "Barefoot walking",
    tagline: "Walking without shoes on safe, natural ground",
    overview:
      "Walking barefoot on grass, sand, soil or smooth ground. Feet work through a fuller range of movement than in shoes, and skin gets more contact with the surface. Feet need time to adapt, and hard or hot surfaces and sharp objects are the main risks.",
    howToStart: "Start with 5 to 10 minutes on soft, familiar ground and add time gradually.",
    safetyNote: "Avoid hot pavement, glass and rough ground. People with diabetes or reduced foot sensation should check with a doctor first.",
    role: "hero",
    groups: ["nature-contact", "no-equipment-habits"],
  },
  {
    slug: "gardening",
    name: "Gardening",
    tagline: "Growing food and plants by hand",
    overview:
      "Growing vegetables, herbs, fruit or flowers. It combines light to moderate physical work, time outdoors and a supply of fresh produce. It is one of the oldest food-producing practices in the world.",
    howToStart: "Start with a few easy plants such as herbs or leafy greens, in a bed or pots, and learn what grows in your season.",
    safetyNote: "Wear sun protection and gloves, keep tetanus vaccination up to date, and wash hands after handling soil.",
    role: "hero",
    groups: ["nature-contact", "traditional-practices"],
  },
  {
    slug: "forest-bathing",
    name: "Forest bathing",
    tagline: "A slow, quiet walk among trees",
    overview:
      "Spending unhurried time in woodland, paying attention to what you see, hear and smell rather than exercising. The practice comes from Japan, where it is known as shinrin-yoku. It is about calm, not distance.",
    howToStart: "Choose a quiet wooded spot, switch off notifications, and walk slowly for 20 to 30 minutes.",
    role: "hero",
    groups: ["nature-contact"],
  },

  // ---- Strength & power training -------------------------------------------------------------
  {
    slug: "weightlifting",
    name: "Weightlifting",
    tagline: "Lifting weights to build strength and muscle",
    overview:
      "Training with barbells, dumbbells, machines or other resistance. WHO recommends that adults do muscle-strengthening activities involving the major muscle groups on 2 or more days a week, alongside aerobic activity.",
    howToStart: "Learn a few basic lifts with light weights, ideally with a coach, and increase the load slowly.",
    safetyNote: "Use good form, warm up, and do not lift heavy alone without a spotter. Check with a doctor first if you have a heart or joint condition.",
    role: "hero",
    groups: ["strength-power-training"],
    sources: [
      {
        slug: "who-physical-activity-fact-sheet",
        note: "WHO recommends muscle-strengthening activity on 2 or more days a week for adults.",
      },
    ],
  },
  {
    slug: "sprinting",
    name: "Sprinting",
    tagline: "Short, fast, all-out runs with full rest between",
    overview:
      "Running very fast for short distances such as 20 to 100 metres, with long rests between runs. It is a demanding, high-intensity form of exercise that needs little equipment but a good warm-up.",
    howToStart: "Warm up well, start at about 70 percent effort over short distances, and add speed over several weeks.",
    safetyNote: "Strains of the hamstrings and calves are common if you skip the warm-up or go all-out too soon.",
    role: "hero",
    groups: ["strength-power-training", "no-equipment-habits"],
  },
  {
    slug: "bodyweight-training",
    name: "Bodyweight training",
    tagline: "Push-ups, squats and pull-ups with no equipment",
    overview:
      "Strength training that uses your own body as resistance, such as push-ups, squats, lunges and pull-ups. It can be done anywhere and scaled easily by changing the angle, tempo or number of repetitions.",
    howToStart: "Learn 4 to 5 basic movements, do 2 to 3 sets two or three days a week, and add repetitions gradually.",
    role: "hero",
    groups: ["strength-power-training", "no-equipment-habits"],
  },
  {
    slug: "loaded-carries",
    name: "Loaded carries",
    tagline: "Carrying heavy things on your feet",
    overview:
      "Walking while carrying a heavy load, such as buckets, sandbags, a weighted backpack or a bundle on the shoulder. People have carried water, firewood and goods this way for thousands of years, and it trains grip, back and legs.",
    howToStart: "Start with a load you can carry comfortably for 30 to 60 seconds, keep your back straight, and add weight slowly.",
    safetyNote: "Build up gradually to avoid back strain, and put the load down if form breaks.",
    role: "hero",
    groups: ["strength-power-training", "traditional-practices"],
  },

  // ---- Everyday movement ---------------------------------------------------------------------
  {
    slug: "walking",
    name: "Walking",
    tagline: "The simplest everyday exercise",
    overview:
      "Walking at an easy to brisk pace for transport, errands or leisure. Brisk walking counts as moderate-intensity activity, and WHO recommends 150 to 300 minutes of moderate activity a week for adults, in any combination of bouts.",
    howToStart: "Add a 10-minute walk after a meal and build up to 30 minutes on most days.",
    role: "hero",
    groups: ["everyday-movement", "traditional-practices", "no-equipment-habits"],
    sources: [
      {
        slug: "who-physical-activity-fact-sheet",
        note: "WHO's weekly activity target for adults, which brisk walking counts toward.",
      },
    ],
  },
  {
    slug: "breaking-up-sitting",
    name: "Breaking up long sitting",
    tagline: "Standing and moving a little every half hour or so",
    overview:
      "Interrupting long periods of sitting with a minute or two of standing, stretching or walking. Many guidelines advise limiting long, unbroken sitting, though the best interval is not settled.",
    howToStart: "Set a reminder every 30 to 60 minutes to stand, stretch or walk for a minute or two.",
    role: "baseline",
    groups: ["everyday-movement", "no-equipment-habits"],
  },
  {
    slug: "stretching-mobility",
    name: "Stretching and mobility work",
    tagline: "Gentle movement to keep joints moving freely",
    overview:
      "Slow stretches and joint-moving exercises, held or repeated gently. They help keep movement comfortable and are a useful warm-up or cool-down. Stretching alone does not replace aerobic or strength exercise.",
    howToStart: "Spend 5 to 10 minutes after a walk or workout moving through your hips, shoulders and back.",
    safetyNote: "Stretch to mild tension only; sharp pain means stop.",
    role: "baseline",
    groups: ["everyday-movement", "no-equipment-habits"],
  },

  // ---- Heat & cold exposure ------------------------------------------------------------------
  {
    slug: "sauna",
    name: "Sauna",
    tagline: "Sitting in dry heat for 10 to 20 minutes",
    overview:
      "Sitting in a hot room, traditionally in Finland and across many cultures, to sweat and relax. It is generally enjoyed for relaxation. Research on longer-term effects is promising in places but mostly observational.",
    howToStart: "Begin with 5 to 10 minutes at a moderate temperature, rest and drink water afterward.",
    safetyNote:
      "Do not use a sauna after alcohol. Check with a doctor if you are pregnant, have heart or blood-pressure problems, or feel unwell. Leave if you feel dizzy.",
    role: "contested",
    groups: ["heat-cold-exposure", "traditional-practices"],
  },
  {
    slug: "cold-water-immersion",
    name: "Cold water immersion",
    tagline: "Cold showers, baths or dips in cold water",
    overview:
      "Immersing the body in cold water, from a short cold shower to a dip in a cold lake. People use it for alertness and recovery. Research on lasting benefits is still limited and mixed.",
    howToStart: "Finish a normal shower with 20 to 30 seconds of cool water and extend gradually.",
    safetyNote:
      "Cold water can cause a sudden gasp and a spike in heart rate. Never swim in cold open water alone. Check with a doctor if you have heart or blood-pressure problems.",
    role: "contested",
    groups: ["heat-cold-exposure"],
  },

  // ---- Eating patterns ----------------------------------------------------------------------------
  {
    slug: "intermittent-fasting",
    name: "Intermittent fasting",
    tagline: "Eating only within a set window each day",
    overview:
      "Limiting eating to certain hours or days, for example eating only within an 8-hour window. Fasting is a long-standing practice in many traditions. Evidence on benefits compared with simply eating less is still being debated.",
    howToStart: "Begin with a gentle overnight gap of about 12 hours and see how you feel before changing anything.",
    safetyNote:
      "Not suitable for everyone. Talk to a doctor first if you are pregnant or breastfeeding, under 18, have diabetes or take regular medicines, or have ever had an eating disorder.",
    role: "contested",
    groups: ["eating-patterns", "traditional-practices"],
  },
  {
    slug: "late-night-eating",
    name: "Late-night eating",
    tagline: "Large meals shortly before bed",
    overview:
      "Eating a large meal or heavy snacks close to bedtime. The CDC lists avoiding large meals before bedtime among habits that can improve sleep.",
    howToStart: "Finish the main meal two to three hours before bed and keep any late snack light.",
    role: "contested",
    groups: ["eating-patterns"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC lists avoiding large meals before bedtime among habits that can improve sleep.",
      },
    ],
  },

  // ---- Sleep & recovery habits ---------------------------------------------------------------------
  {
    slug: "consistent-sleep-schedule",
    name: "Consistent sleep schedule",
    tagline: "Going to bed and getting up at the same time every day",
    overview:
      "Keeping bedtime and wake time about the same each day, including weekends. The CDC lists going to bed and getting up at the same time every day among habits that can improve sleep.",
    howToStart: "Choose a wake-up time you can keep, then set a bedtime 7 to 8 hours earlier and hold to it for two weeks.",
    role: "hero",
    groups: ["sleep-recovery", "no-equipment-habits"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC lists a consistent bedtime and wake time among habits that can improve sleep.",
      },
    ],
  },
  {
    slug: "getting-enough-sleep",
    name: "Getting enough sleep",
    tagline: "Seven or more hours a night for most adults",
    overview:
      "Sleeping long enough to wake rested. The CDC recommends that adults aged 18 to 60 get at least 7 hours a night, with the needed amount changing as people age.",
    howToStart: "Protect a 7 to 8 hour window, and talk to a doctor if you often cannot sleep or wake unrefreshed.",
    safetyNote: "Regular sleep trouble or loud snoring with daytime tiredness are worth discussing with a healthcare provider.",
    role: "hero",
    groups: ["sleep-recovery", "no-equipment-habits"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC: adults aged 18 to 60 should get 7 or more hours of sleep per night.",
      },
    ],
  },
  {
    slug: "afternoon-nap",
    name: "Afternoon nap",
    tagline: "A short rest in the middle of the day",
    overview:
      "A short daytime sleep of about 10 to 30 minutes. Many people find a brief nap refreshing, while long or late naps can make it harder to fall asleep at night.",
    howToStart: "Nap before mid-afternoon, set an alarm for 20 to 30 minutes, and lie down somewhere quiet.",
    role: "contested",
    groups: ["sleep-recovery"],
  },

  // ---- Screen & digital habits ---------------------------------------------------------------------
  {
    slug: "late-night-screen-use",
    name: "Late-night screen use",
    tagline: "Phones, tablets and TV in the last hour before sleep",
    overview:
      "Using screens close to bedtime. The CDC advises turning off electronic devices at least 30 minutes before bedtime as one of the habits that can improve sleep.",
    howToStart: "Charge your phone outside the bedroom and set a screen cut-off time 30 to 60 minutes before bed.",
    role: "villain",
    groups: ["screen-digital-habits"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC lists turning off electronic devices at least 30 minutes before bed as a habit that can improve sleep.",
      },
    ],
  },
  {
    slug: "doomscrolling",
    name: "Doomscrolling",
    tagline: "Endless scrolling through upsetting or low-value feeds",
    overview:
      "Long, passive scrolling through news or social media feeds, often of distressing content. Studies link heavy passive social media use with poorer mood and sleep, but most of the evidence is observational, so it does not prove cause.",
    howToStart: "Set a daily time limit in your phone settings and replace one scrolling session with a short walk.",
    role: "villain",
    groups: ["screen-digital-habits"],
  },
  {
    slug: "screen-free-evenings",
    name: "Screen-free evenings",
    tagline: "Putting screens away for the last part of the day",
    overview:
      "Choosing not to use screens for the last hour or two of the evening and doing something else, such as cooking, reading, a walk or talking. It matches the CDC's advice to turn off devices at least 30 minutes before bed.",
    howToStart: "Pick one or two evenings a week to begin, tell the people you live with, and have a simple alternative ready.",
    role: "hero",
    groups: ["screen-digital-habits", "no-equipment-habits"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC lists turning off electronic devices at least 30 minutes before bed as a habit that can improve sleep.",
      },
    ],
  },

  // ---- Smoking, alcohol & substances ------------------------------------------------------------------
  {
    slug: "smoking",
    name: "Smoking",
    tagline: "Tobacco smoking in any form",
    overview:
      "Smoking tobacco, in cigarettes, pipes, water pipes or other forms. WHO states that all forms of tobacco use are harmful, that there is no safe level of exposure, and that tobacco damages nearly every organ of the body.",
    howToStart:
      "To quit, set a date, tell people, and ask a doctor or pharmacist about support. WHO says counselling and medication can more than double a tobacco user's chance of quitting.",
    safetyNote: "If you want to stop and are finding it hard, speak to a doctor, pharmacist or a local quit-line.",
    role: "villain",
    groups: ["smoking-alcohol-substances"],
    sources: [
      {
        slug: "who-tobacco-fact-sheet",
        note: "WHO: all forms of tobacco use are harmful with no safe exposure level; counselling and medication can more than double the chance of quitting.",
      },
    ],
  },
  {
    slug: "vaping",
    name: "Vaping",
    tagline: "Inhaling nicotine or flavored vapor from e-cigarettes",
    overview:
      "Using an electronic cigarette, which heats a liquid that usually contains nicotine. Nicotine is highly addictive, and the long-term effects of vaping are still being studied. Using e-cigarettes together with cigarettes is not safer than either alone.",
    howToStart: "If you want to stop, ask a doctor or pharmacist about support, and tell the people around you.",
    role: "contested",
    groups: ["smoking-alcohol-substances"],
  },
  {
    slug: "alcohol-drinking",
    name: "Alcohol drinking",
    tagline: "Drinking beer, wine or spirits",
    overview:
      "Drinking alcohol. Health risks rise with the amount drunk. The CDC lists avoiding alcohol before bedtime among habits that can improve sleep.",
    howToStart: "If you want to cut back, set drink-free days, switch to smaller servings, and avoid drinking close to bedtime.",
    safetyNote: "If you cannot cut back or feel dependent on alcohol, speak to a doctor or a local support service.",
    role: "contested",
    groups: ["smoking-alcohol-substances"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC lists avoiding alcohol before bedtime among habits that can improve sleep.",
      },
    ],
  },
  {
    slug: "caffeine-late-in-day",
    name: "Caffeine late in the day",
    tagline: "Coffee, tea or energy drinks in the afternoon and evening",
    overview:
      "Drinking caffeinated drinks in the afternoon or evening. The CDC lists avoiding caffeine in the afternoon or evening among habits that can improve sleep.",
    howToStart: "Move your last coffee or tea to before early afternoon and see if you fall asleep more easily.",
    role: "contested",
    groups: ["smoking-alcohol-substances"],
    sources: [
      {
        slug: "cdc-about-sleep",
        note: "CDC lists avoiding caffeine in the afternoon or evening among habits that can improve sleep.",
      },
    ],
  },

  // ---- Grooming & skin routines ------------------------------------------------------------------------
  {
    slug: "daily-sunscreen-use",
    name: "Daily sunscreen use",
    tagline: "Sunscreen on exposed skin when the UV index is up",
    overview:
      "Applying sunscreen to exposed skin on days when the UV index is 3 or above. WHO recommends sun protection at that level, using shade, clothing, a hat and sunglasses as well. Sunscreen reduces burning but does not block all UV, so it should not be used to stay in the sun longer.",
    howToStart: "Check the day's UV index, apply a generous layer 15 to 30 minutes before going out, and reapply after sweating or swimming.",
    safetyNote: "Sunscreen is one layer of protection. Use shade, clothing and a hat too.",
    role: "hero",
    groups: ["grooming-skin-routines", "no-equipment-habits"],
    sources: [
      {
        slug: "who-ultraviolet-radiation-fact-sheet",
        note: "WHO: sun protection is recommended when the UV index is 3 and above.",
      },
    ],
  },
  {
    slug: "scalp-massage",
    name: "Scalp massage",
    tagline: "Rubbing the scalp with your fingertips for a few minutes",
    overview:
      "Gently massaging the scalp with the fingertips, with or without oil, for a few minutes a day. It is a pleasant routine for many people. Evidence that it changes hair growth is limited, so it should be treated as a comfort habit, not a treatment.",
    howToStart: "Use clean fingertips in slow circles for 3 to 5 minutes, with light pressure, before washing your hair.",
    role: "contested",
    groups: ["grooming-skin-routines", "no-equipment-habits"],
  },
  {
    slug: "gentle-skin-cleansing",
    name: "Gentle skin cleansing",
    tagline: "Washing the face with mild soap and lukewarm water",
    overview:
      "Washing the face once or twice a day with a mild cleanser and lukewarm water, then patting dry. Harsh scrubbing and very hot water can irritate skin.",
    howToStart: "Use a fragrance-free mild cleanser, wash for about 30 seconds, rinse well and pat dry.",
    role: "baseline",
    groups: ["grooming-skin-routines", "no-equipment-habits"],
  },
];

/** from = the activity you might drop, to = what to do instead (kind "alternative"), or a peer (kind "similar"). */
export const ACTIVITY_RELATIONS: ActivityRelationSeed[] = [
  // Drop -> do instead
  { from: "late-night-screen-use", to: "screen-free-evenings", kind: "alternative" },
  { from: "late-night-screen-use", to: "evening-light-dimming", kind: "alternative" },
  { from: "doomscrolling", to: "walking", kind: "alternative" },
  { from: "doomscrolling", to: "forest-bathing", kind: "alternative" },
  { from: "doomscrolling", to: "screen-free-evenings", kind: "alternative" },
  { from: "late-night-eating", to: "consistent-sleep-schedule", kind: "alternative" },
  // Peers
  { from: "hiking", to: "forest-bathing", kind: "similar" },
  { from: "forest-bathing", to: "hiking", kind: "similar" },
  { from: "sunrise-walk", to: "walking", kind: "similar" },
  { from: "walking", to: "sunrise-walk", kind: "similar" },
  { from: "grounding", to: "barefoot-walking", kind: "similar" },
  { from: "barefoot-walking", to: "grounding", kind: "similar" },
  { from: "weightlifting", to: "bodyweight-training", kind: "similar" },
  { from: "bodyweight-training", to: "weightlifting", kind: "similar" },
  { from: "sauna", to: "cold-water-immersion", kind: "similar" },
  { from: "cold-water-immersion", to: "sauna", kind: "similar" },
  { from: "getting-enough-sleep", to: "consistent-sleep-schedule", kind: "similar" },
  { from: "consistent-sleep-schedule", to: "getting-enough-sleep", kind: "similar" },
  { from: "sunning", to: "daily-sunscreen-use", kind: "similar" },
  { from: "smoking", to: "vaping", kind: "similar" },
  { from: "vaping", to: "smoking", kind: "similar" },
];