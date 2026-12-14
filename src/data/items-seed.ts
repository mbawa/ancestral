import type { ItemGroupSeed, ItemRelationSeed, ItemSeed, ItemSourceSeed } from "./item-types";

/**
 * Bootstrap content for /items.
 *
 * Wording rules: describe what the item is and how it behaves; separate what is
 * established from what is debated; no medical claims. Only the sources listed
 * in ITEM_SOURCES are real and verified. Every other statement is covered by the
 * "sources pending" placeholder until a real source is attached.
 *
 * Group names are written to read well after Start / Stop / More / Less.
 */

export const ITEMS_PLACEHOLDER_SOURCE_SLUG = "items-sources-pending";

export const ITEM_SOURCES: ItemSourceSeed[] = [
  {
    slug: ITEMS_PLACEHOLDER_SOURCE_SLUG,
    title: "Sources pending (prototype item text)",
    authorOrOrg: "Ancestral (internal)",
    sourceType: "internal_placeholder",
    evidenceTier: 9,
    notes:
      "This description is a plain-language summary written for the prototype. Statements on this page are not yet linked to published sources.",
  },
  {
    slug: "fda-sunscreen-consumer",
    title: "Sunscreen: How to Help Protect Your Skin from the Sun",
    authorOrOrg: "U.S. Food and Drug Administration",
    year: 2026,
    url: "https://www.fda.gov/drugs/understanding-over-counter-medicines/sunscreen-how-help-protect-your-skin-sun",
    sourceType: "report",
    evidenceTier: 3,
  },
  {
    slug: "fda-lead-glazed-pottery-qa",
    title: "Questions and Answers: Lead-Glazed Traditional Pottery",
    authorOrOrg: "U.S. Food and Drug Administration",
    url: "https://www.fda.gov/food/environmental-contaminants-food/questions-and-answers-lead-glazed-traditional-pottery",
    sourceType: "report",
    evidenceTier: 3,
  },
];

// Parents first. Top-level groups are not browse groups; the browse families sit under them.
export const ITEM_GROUPS: ItemGroupSeed[] = [
  { slug: "kitchen-cooking", name: "Kitchen & cooking", parent: null, kind: "family" },
  {
    slug: "traditional-cookware",
    name: "Traditional & uncoated cookware",
    description: "Cast iron, carbon steel, stainless steel, clay and stone: cookware without a synthetic nonstick coating.",
    parent: "kitchen-cooking",
    kind: "family",
    browse: true,
  },
  {
    slug: "coated-reactive-cookware",
    name: "Coated & reactive cookware",
    description: "Nonstick-coated pans and bare aluminum, the cookware most often questioned in natural-living circles.",
    parent: "kitchen-cooking",
    kind: "family",
    browse: true,
  },
  {
    slug: "food-storage",
    name: "Food storage & serveware",
    description: "Containers for storing, carrying and reheating food.",
    parent: "kitchen-cooking",
    kind: "family",
    browse: true,
  },
  {
    slug: "kitchen-prep-tools",
    name: "Kitchen prep tools",
    description: "Cutting boards and other surfaces food touches while you prepare it.",
    parent: "kitchen-cooking",
    kind: "family",
    browse: true,
  },
  { slug: "clothing-bedding", name: "Clothing & bedding", parent: null, kind: "family" },
  {
    slug: "natural-fiber-clothing",
    name: "Natural-fiber clothing",
    description: "Linen, cotton and wool: clothing made from plant and animal fibres.",
    parent: "clothing-bedding",
    kind: "family",
    browse: true,
  },
  {
    slug: "synthetic-fiber-clothing",
    name: "Synthetic-fiber clothing",
    description: "Polyester, nylon and similar fabrics made from petroleum-based fibres.",
    parent: "clothing-bedding",
    kind: "family",
    browse: true,
  },
  {
    slug: "bedding-sleep-setup",
    name: "Bedding & sleep setup",
    description: "Sheets, curtains and other things that shape your sleep environment.",
    parent: "clothing-bedding",
    kind: "family",
    browse: true,
  },
  {
    slug: "footwear",
    name: "Footwear",
    description: "Shoes, from thin and flexible to heavily cushioned.",
    parent: "clothing-bedding",
    kind: "family",
    browse: true,
  },
  {
    slug: "sun-protection-gear",
    name: "Sun protection gear",
    description: "Sunscreen, hats and eyewear that reduce sun exposure when you need it.",
    parent: null,
    kind: "family",
    browse: true,
  },
  { slug: "plastic-items", name: "Plastic items", parent: null, kind: "tag" },
  { slug: "traditional-materials", name: "Traditional materials", parent: null, kind: "tag" },
];

export const ITEMS: ItemSeed[] = [
  // ---- Traditional & uncoated cookware ------------------------------------------------
  {
    slug: "cast-iron-pan",
    name: "Cast iron pan",
    tagline: "A heavy, long-lived pan that gets better with use",
    overview:
      "A pan cast from iron that holds heat evenly and can last for generations. Seasoning (baked-on oil) gives it a naturally low-stick surface. Cooking in it can add a small amount of iron to food, more so with moist or acidic dishes.",
    safetyNote:
      "People who need to limit iron intake, for example with iron overload conditions, should ask their doctor before cooking in cast iron regularly.",
    materialNote: "Seasoned cast iron",
    role: "hero",
    groups: ["traditional-cookware", "traditional-materials"],
  },
  {
    slug: "carbon-steel-pan",
    name: "Carbon steel pan",
    tagline: "Like cast iron, but lighter and quicker to heat",
    overview:
      "A pan stamped from iron and carbon steel. It is seasoned like cast iron, heats and cools faster, and is much lighter, which is why it is common in restaurant kitchens. Long simmering of acidic food can strip the seasoning, so it is best for searing and frying.",
    materialNote: "Seasoned carbon steel",
    role: "hero",
    groups: ["traditional-cookware", "traditional-materials"],
  },
  {
    slug: "stainless-steel-pan",
    name: "Stainless steel pan",
    tagline: "Durable, non-reactive for most foods, no coating",
    overview:
      "An iron, chromium (and usually nickel) alloy that needs no seasoning and does not react with most foods. Food sticks unless the pan is properly heated and oiled. Small amounts of metals can leach, mostly with acidic, long-cooked food and in new pans.",
    safetyNote: "People with a nickel allergy may react to nickel-containing stainless steel and should check the grade.",
    materialNote: "18/10 or similar stainless steel alloy",
    role: "baseline",
    groups: ["traditional-cookware"],
  },
  {
    slug: "enameled-cast-iron-pot",
    name: "Enameled cast iron pot",
    tagline: "Cast iron with a glass-like coating, no seasoning needed",
    overview:
      "Cast iron coated with fused glass enamel. It has the heat retention of cast iron but is non-reactive, so it handles tomato dishes and long braises well, and it needs no seasoning. The enamel can chip if banged or overheated.",
    materialNote: "Cast iron with glass enamel",
    role: "baseline",
    groups: ["traditional-cookware"],
  },
  {
    slug: "earthenware-clay-pot",
    name: "Earthenware clay pot",
    tagline: "A traditional pot for slow, gentle cooking",
    overview:
      "A pot formed from fired clay, used for slow cooking in many food traditions. It heats gently and keeps moisture in. It is fragile, can crack with sudden temperature changes, and some pots need soaking or curing before first use.",
    safetyNote:
      "Glazes on some traditional or decorative pottery can contain lead that leaches into food. Buy pots made for cooking from makers who state they use lead-free glazes, avoid decorative pieces, and stop using chipped or cracked pots.",
    materialNote: "Fired clay, glazed or unglazed",
    role: "hero",
    groups: ["traditional-cookware", "traditional-materials"],
    sources: [
      {
        slug: "fda-lead-glazed-pottery-qa",
        note: "FDA explains that lead in the glazes of some traditional pottery can leach into food and drink.",
      },
    ],
  },
  {
    slug: "stone-cookware",
    name: "Stone cookware",
    tagline: "Cookware carved from solid stone such as soapstone",
    overview:
      "Pots, pans and griddles made from solid stone, most commonly soapstone. Stone heats slowly and stays hot for a long time. It can crack if heated or cooled too fast, and it is heavy.",
    safetyNote: "Buy from makers who state the stone is food-safe, and avoid sudden temperature changes.",
    materialNote: "Solid stone (for example soapstone)",
    role: "hero",
    groups: ["traditional-cookware", "traditional-materials"],
  },

  // ---- Coated & reactive cookware -----------------------------------------------------
  {
    slug: "ptfe-nonstick-pan",
    name: "PTFE nonstick pan",
    tagline: "Easy cleanup, but a coating that wears and should not be overheated",
    overview:
      "A pan with a PTFE (often sold as Teflon) nonstick coating. It needs little fat and cleans easily, but the coating wears with use, scratches and heat, so most pans are replaced every few years. PFOA, once used to make PTFE, has been phased out by major manufacturers. How much nonstick cookware contributes to overall exposure to PFAS chemicals is still debated.",
    safetyNote:
      "Do not preheat an empty nonstick pan or cook at very high heat. Overheated coatings can release fumes that irritate people and can be fatal to pet birds. Stop using pans with deeply scratched or flaking coating.",
    materialNote: "PTFE coating on aluminum or steel",
    role: "villain",
    groups: ["coated-reactive-cookware"],
  },
  {
    slug: "ceramic-coated-pan",
    name: "Ceramic-coated pan",
    tagline: "A PTFE-free nonstick alternative with a shorter life",
    overview:
      "A pan with a mineral-based (sol-gel) coating marketed as PTFE-free. It works like nonstick at first, but many users report the nonstick effect fading sooner than with PTFE, especially with high heat or abrasive cleaning. What the coating is made of varies by brand.",
    materialNote: "Sol-gel ceramic coating on aluminum or steel",
    role: "contested",
    groups: ["coated-reactive-cookware"],
  },
  {
    slug: "aluminum-cookware",
    name: "Aluminum cookware",
    tagline: "Light and cheap, but reactive with acidic and salty food",
    overview:
      "Cookware made from aluminum, which heats fast and is light. Bare aluminum reacts with acidic and salty foods and can add aluminum to them. How much this matters for health is debated. Anodized aluminum has a hardened surface that reacts less.",
    safetyNote: "Avoid cooking long-simmered acidic dishes or storing them in bare aluminum.",
    materialNote: "Bare or anodized aluminum",
    role: "contested",
    groups: ["coated-reactive-cookware"],
  },

  // ---- Food storage & serveware -------------------------------------------------------
  {
    slug: "glass-food-container",
    name: "Glass food container",
    tagline: "Does not absorb odors or stains, easy to reheat in",
    overview:
      "A storage container made of glass, usually with a lid. Glass does not absorb odors or stains and is safe for the oven or microwave when the maker says so. It is heavier than plastic and can break, and lids are often still plastic.",
    safetyNote: "Avoid sudden temperature changes (fridge to hot oven) unless the container is labeled for it.",
    materialNote: "Tempered soda-lime or borosilicate glass",
    role: "hero",
    groups: ["food-storage"],
  },
  {
    slug: "plastic-food-container",
    name: "Plastic food container",
    tagline: "Cheap and light, with chemical migration that rises with heat and wear",
    overview:
      "A storage container made of plastic. It is light, cheap and shatterproof. Chemicals can migrate from plastic into food, more so with heat, fatty foods and scratched or old containers. Regulators set limits, but how much low-level exposure matters for health is debated.",
    safetyNote: "Do not heat food in plastic unless it is labeled microwave-safe, and replace scratched or warped containers.",
    materialNote: "Polypropylene or other plastics",
    role: "villain",
    groups: ["food-storage", "plastic-items"],
  },
  {
    slug: "stainless-steel-food-container",
    name: "Stainless steel food container",
    tagline: "Unbreakable and odor-free, but not for the microwave",
    overview:
      "A storage or lunch container made of stainless steel. It is durable, does not absorb odors and is lighter than glass. It cannot go in a microwave, and the lid is often plastic or silicone.",
    materialNote: "Stainless steel body",
    role: "hero",
    groups: ["food-storage"],
  },

  // ---- Kitchen prep tools -------------------------------------------------------------
  {
    slug: "wooden-cutting-board",
    name: "Wooden cutting board",
    tagline: "Gentle on knives, needs a little care",
    overview:
      "A cutting board made of hardwood such as maple or walnut. It is gentler on knife edges and does not shed plastic. Research on whether wood or plastic is more hygienic is mixed, so either way wash boards well after raw meat. It should be hand-washed, not soaked, and oiled now and then.",
    materialNote: "Hardwood, end or edge grain",
    role: "hero",
    groups: ["kitchen-prep-tools", "traditional-materials"],
  },
  {
    slug: "plastic-cutting-board",
    name: "Plastic cutting board",
    tagline: "Dishwasher-friendly, but cuts wear it down",
    overview:
      "A cutting board made of polyethylene or polypropylene. It is cheap and dishwasher-safe. Knife cuts leave grooves that are harder to clean, and small plastic particles can end up in food as the board wears; how much, and whether it matters, is still being studied.",
    safetyNote: "Replace boards with deep grooves.",
    materialNote: "Polyethylene or polypropylene",
    role: "villain",
    groups: ["kitchen-prep-tools", "plastic-items"],
  },

  // ---- Natural-fiber clothing -----------------------------------------------------------
  {
    slug: "linen-shirt",
    name: "Linen shirt",
    tagline: "Breathable and strong, softens with washing",
    overview:
      "A shirt woven from flax fibre. Linen is breathable, strong and absorbs moisture, then dries relatively quickly. It wrinkles easily and gets softer with each wash.",
    materialNote: "Flax linen",
    role: "hero",
    groups: ["natural-fiber-clothing", "traditional-materials"],
  },
  {
    slug: "cotton-underwear",
    name: "Cotton underwear",
    tagline: "Soft and absorbent, slower to dry than synthetics",
    overview:
      "Underwear made from cotton. Cotton is soft, breathable and absorbent, which many people find comfortable for everyday wear. It dries more slowly than synthetic fabrics when wet.",
    materialNote: "Cotton",
    role: "hero",
    groups: ["natural-fiber-clothing"],
  },
  {
    slug: "merino-wool-base-layer",
    name: "Merino wool base layer",
    tagline: "Warm when cold, resists odor",
    overview:
      "A close-fitting top made of fine merino wool. Wool insulates even when damp and resists odors, which makes it popular for outdoor use. Merino is finer than ordinary wool, though some people still find wool itchy. It needs gentle washing.",
    materialNote: "Merino wool, sometimes blended",
    role: "hero",
    groups: ["natural-fiber-clothing", "traditional-materials"],
  },

  // ---- Synthetic-fiber clothing ---------------------------------------------------------
  {
    slug: "polyester-shirt",
    name: "Polyester shirt",
    tagline: "Durable and quick-drying, but less breathable",
    overview:
      "A shirt made from polyester, a petroleum-based plastic fibre. It is durable, wrinkle-resistant and dries fast, but breathes less than natural fibres and tends to hold odor. It sheds microfibres when washed. Evidence that wearing polyester harms health is limited; the better-documented concerns are odor and microfibre pollution.",
    materialNote: "Polyester (PET) fibre",
    role: "contested",
    groups: ["synthetic-fiber-clothing"],
  },
  {
    slug: "polyester-underwear",
    name: "Polyester underwear",
    tagline: "Quick-drying, but traps heat and moisture for some people",
    overview:
      "Underwear made from polyester or polyester blends. It dries fast and feels smooth, but breathes less than cotton, which some people find sweatier. Evidence of health harm from polyester underwear specifically is limited, so this is mostly a comfort and skin-sensitivity choice.",
    materialNote: "Polyester or polyester-elastane blend",
    role: "villain",
    groups: ["synthetic-fiber-clothing"],
  },
  {
    slug: "nylon-activewear",
    name: "Nylon activewear",
    tagline: "Stretchy and strong, with the same trade-offs as polyester",
    overview:
      "Sports clothing made from nylon, a synthetic fibre that is strong, stretchy and quick-drying. Like polyester it breathes less than natural fibres, can hold odors, and sheds microfibres in the wash.",
    materialNote: "Nylon (polyamide), often blended with elastane",
    role: "contested",
    groups: ["synthetic-fiber-clothing"],
  },

  // ---- Bedding & sleep setup ------------------------------------------------------------
  {
    slug: "linen-bed-sheets",
    name: "Linen bed sheets",
    tagline: "Breathable sheets that last for years",
    overview:
      "Sheets woven from flax. Linen is breathable and durable, feels crisp at first and softens with washing. It is more expensive than cotton and wrinkles easily.",
    materialNote: "Flax linen",
    role: "hero",
    groups: ["bedding-sleep-setup", "traditional-materials"],
  },
  {
    slug: "cotton-bed-sheets",
    name: "Cotton bed sheets",
    tagline: "The everyday standard, soft and easy to wash",
    overview:
      "Sheets made from cotton, in weaves such as percale and sateen. Cotton is breathable, widely available and easy to wash. Quality ranges widely with fibre length and weave.",
    materialNote: "Cotton",
    role: "baseline",
    groups: ["bedding-sleep-setup"],
  },
  {
    slug: "polyester-bed-sheets",
    name: "Polyester bed sheets",
    tagline: "Cheap and wrinkle-free, but warmer and less breathable",
    overview:
      "Sheets made from polyester or microfibre. They are inexpensive, durable and resist wrinkles, but they breathe less than cotton or linen, so some people sleep warmer on them. They shed microfibres in the wash.",
    materialNote: "Polyester microfibre",
    role: "contested",
    groups: ["bedding-sleep-setup", "synthetic-fiber-clothing"],
  },
  {
    slug: "blackout-curtains",
    name: "Blackout curtains",
    tagline: "Keep street light and early sun out of the bedroom",
    overview:
      "Thick or lined curtains that block most outside light. Light at night can disturb sleep and shift the body clock, and blocking street or early-morning light is a common fix. Fit matters: gaps around the edges let light in.",
    materialNote: "Lined or triple-weave fabric",
    role: "baseline",
    groups: ["bedding-sleep-setup"],
  },

  // ---- Sun protection gear --------------------------------------------------------------
  {
    slug: "mineral-sunscreen",
    name: "Mineral sunscreen",
    tagline: "Zinc oxide or titanium dioxide that sits on the skin",
    overview:
      "A sunscreen whose active ingredient is zinc oxide, titanium dioxide, or both. These minerals work on the surface of the skin by scattering and absorbing UV. The FDA recognizes both as generally safe and effective. They can leave a white cast, and sunscreen must be applied generously and reapplied to work.",
    safetyNote:
      "No sunscreen blocks all UV. Use it together with shade, clothing and a hat, and know that more sun still means more burn and skin-cancer risk.",
    materialNote: "Zinc oxide and/or titanium dioxide",
    role: "hero",
    groups: ["sun-protection-gear"],
    sources: [
      {
        slug: "fda-sunscreen-consumer",
        note: "FDA's consumer guidance on sunscreen, including which active ingredients it recognizes as safe and effective.",
      },
    ],
  },
  {
    slug: "chemical-sunscreen",
    name: "Chemical sunscreen",
    tagline: "Organic UV filters that absorb into the skin's top layer",
    overview:
      "A sunscreen whose active ingredients are organic (carbon-based) UV filters, such as avobenzone or octocrylene. They are light and rub in clear. The FDA says there is evidence that at least some sunscreen ingredients are absorbed through the skin; it has asked for more safety data on many, and in June 2026 added bemotrizinol as a permitted ingredient. Sunscreen of any type is better than none when it is the difference between using it and not.",
    safetyNote:
      "No sunscreen blocks all UV. Use it together with shade, clothing and a hat, and apply it generously.",
    materialNote: "Organic UV filters",
    role: "contested",
    groups: ["sun-protection-gear"],
    sources: [
      {
        slug: "fda-sunscreen-consumer",
        note: "FDA's consumer guidance on sunscreen, including absorption of some active ingredients and recent changes to permitted ingredients.",
      },
    ],
  },
  {
    slug: "wide-brim-hat",
    name: "Wide-brim hat",
    tagline: "Shade for the face, ears and neck",
    overview:
      "A hat with a brim all the way around. It shades the face, ears and neck, areas that are easy to miss with sunscreen. A tight weave and a brim wide enough to cast shade matter more than the material.",
    materialNote: "Tightly woven cotton, straw or synthetic",
    role: "baseline",
    groups: ["sun-protection-gear"],
  },
  {
    slug: "uv-blocking-sunglasses",
    name: "UV-blocking sunglasses",
    tagline: "Protect the eyes and the skin around them",
    overview:
      "Sunglasses that block UV light, shielding the eyes and the thin skin around them. Check for a label such as UV400 or 100% UV protection, because lens darkness alone does not tell you whether UV is blocked.",
    materialNote: "UV-blocking lenses, any frame",
    role: "baseline",
    groups: ["sun-protection-gear"],
  },

  // ---- Footwear -------------------------------------------------------------------------
  {
    slug: "barefoot-shoes",
    name: "Barefoot shoes",
    tagline: "Thin, flexible soles and a wide toe box",
    overview:
      "Shoes with a thin, flexible sole, no raised heel and a roomy toe box, designed to let the foot move more like it does barefoot. Research on benefits and injury risk is mixed. If you switch, do it gradually, because feet and calves need time to adapt.",
    materialNote: "Thin flexible sole, zero drop",
    role: "hero",
    groups: ["footwear"],
  },
  {
    slug: "cushioned-running-shoes",
    name: "Cushioned running shoes",
    tagline: "The common default, thick midsole and raised heel",
    overview:
      "Running shoes with a thick cushioned midsole and a raised heel, the most common type sold. Evidence on whether cushioning prevents or contributes to injuries is mixed, so fit and comfort matter more than any single claim.",
    materialNote: "Foam midsole, rubber outsole",
    role: "contested",
    groups: ["footwear"],
  },
];

/** from = the item you might ditch, to = the item you might use instead (kind "alternative"), or a peer (kind "similar"). */
export const ITEM_RELATIONS: ItemRelationSeed[] = [
  // Ditch -> use instead
  { from: "ptfe-nonstick-pan", to: "cast-iron-pan", kind: "alternative" },
  { from: "ptfe-nonstick-pan", to: "carbon-steel-pan", kind: "alternative" },
  { from: "ptfe-nonstick-pan", to: "stainless-steel-pan", kind: "alternative" },
  { from: "ceramic-coated-pan", to: "cast-iron-pan", kind: "alternative" },
  { from: "ceramic-coated-pan", to: "carbon-steel-pan", kind: "alternative" },
  { from: "aluminum-cookware", to: "stainless-steel-pan", kind: "alternative" },
  { from: "aluminum-cookware", to: "enameled-cast-iron-pot", kind: "alternative" },
  { from: "plastic-food-container", to: "glass-food-container", kind: "alternative" },
  { from: "plastic-food-container", to: "stainless-steel-food-container", kind: "alternative" },
  { from: "plastic-cutting-board", to: "wooden-cutting-board", kind: "alternative" },
  { from: "polyester-shirt", to: "linen-shirt", kind: "alternative" },
  { from: "polyester-shirt", to: "merino-wool-base-layer", kind: "alternative" },
  { from: "polyester-underwear", to: "cotton-underwear", kind: "alternative" },
  { from: "nylon-activewear", to: "merino-wool-base-layer", kind: "alternative" },
  { from: "polyester-bed-sheets", to: "linen-bed-sheets", kind: "alternative" },
  { from: "polyester-bed-sheets", to: "cotton-bed-sheets", kind: "alternative" },
  { from: "cushioned-running-shoes", to: "barefoot-shoes", kind: "alternative" },
  // Peers
  { from: "cast-iron-pan", to: "carbon-steel-pan", kind: "similar" },
  { from: "carbon-steel-pan", to: "cast-iron-pan", kind: "similar" },
  { from: "cast-iron-pan", to: "enameled-cast-iron-pot", kind: "variant" },
  { from: "earthenware-clay-pot", to: "stone-cookware", kind: "similar" },
  { from: "stone-cookware", to: "earthenware-clay-pot", kind: "similar" },
  { from: "mineral-sunscreen", to: "chemical-sunscreen", kind: "similar" },
  { from: "chemical-sunscreen", to: "mineral-sunscreen", kind: "similar" },
  { from: "wide-brim-hat", to: "uv-blocking-sunglasses", kind: "similar" },
  { from: "linen-bed-sheets", to: "cotton-bed-sheets", kind: "similar" },
  { from: "linen-shirt", to: "cotton-underwear", kind: "similar" },
];