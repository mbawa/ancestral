import {
  IconAtom, IconBolt, IconBone, IconBrain, IconDroplet, IconFish, IconFlame, IconFlask,
  IconHeartbeat, IconLeaf, IconMeat, IconMilk, IconPlant, IconSalt, IconScale,
  IconShieldCheck, IconSun,
} from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";
import type { NutrientIconKey } from "@/data/types";

export const NUTRIENT_ICONS: Record<NutrientIconKey, Icon> = {
  bone: IconBone, meat: IconMeat, flame: IconFlame, droplet: IconDroplet, leaf: IconLeaf,
  bolt: IconBolt, heart: IconHeartbeat, sun: IconSun, fish: IconFish, atom: IconAtom,
  brain: IconBrain, shield: IconShieldCheck, flask: IconFlask, salt: IconSalt, scale: IconScale,
};

/** Placeholder icon per category slug. */
export const CATEGORY_ICONS: Record<string, Icon> = {
  dairy: IconMilk,
  seafood: IconFish,
  "organ-meats": IconMeat,
  "plant-milks": IconPlant,
};