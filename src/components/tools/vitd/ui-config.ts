import { CLOTHING_PRESETS, TARGET_IU_OPTIONS } from "@/lib/vitd";
import type { FitzpatrickType } from "@/lib/vitd";

// Two-hourly clock times, shown in the user's local time today.
export const TIME_SLOTS = [
  { value: "06:00", label: "6 AM", hour: 6 },
  { value: "08:00", label: "8 AM", hour: 8 },
  { value: "10:00", label: "10 AM", hour: 10 },
  { value: "12:00", label: "12 PM", hour: 12 },
  { value: "14:00", label: "2 PM", hour: 14 },
  { value: "16:00", label: "4 PM", hour: 16 },
  { value: "18:00", label: "6 PM", hour: 18 },
] as const;

export function nearestSlot(hour: number): string {
  let best: string = TIME_SLOTS[0].value;
  let bestDiff = Infinity;
  for (const s of TIME_SLOTS) {
    const diff = Math.abs(s.hour - hour);
    if (diff < bestDiff) {
      best = s.value;
      bestDiff = diff;
    }
  }
  return best;
}

export const SKIN_TYPES: {
  type: FitzpatrickType;
  roman: string;
  color: string;
  blurb: string;
}[] = [
  { type: 1, roman: "I", color: "#F6EDE4", blurb: "Always burns, never tans" },
  { type: 2, roman: "II", color: "#F3D2B3", blurb: "Burns easily, tans minimally" },
  { type: 3, roman: "III", color: "#D6A57C", blurb: "Burns moderately, tans gradually" },
  { type: 4, roman: "IV", color: "#B07950", blurb: "Burns minimally, tans well" },
  { type: 5, roman: "V", color: "#7A4B2A", blurb: "Rarely burns, tans darkly" },
  { type: 6, roman: "VI", color: "#3B2219", blurb: "Very rarely burns, deeply pigmented" },
];

// Presets above 35% give identical minutes in the model (plateau), so "full body"
// is intentionally not offered; "T-shirt & trousers" was added to give a distinct option.
export type ClothingKey = "faceHands" | "armsFace" | "shortsTee" | "swimwear";

export const CLOTHING_OPTIONS: { key: ClothingKey; title: string; percent: number }[] = [
  { key: "faceHands", title: "Face & hands", percent: Math.round(CLOTHING_PRESETS.faceHands * 100) },
  { key: "armsFace", title: "T-shirt & trousers", percent: Math.round(CLOTHING_PRESETS.armsFace * 100) },
  { key: "shortsTee", title: "Shorts & tee", percent: Math.round(CLOTHING_PRESETS.shortsTee * 100) },
  { key: "swimwear", title: "Swimwear", percent: Math.round(CLOTHING_PRESETS.swimwear * 100) },
];

export const TARGETS: number[] = [...TARGET_IU_OPTIONS].sort((a, b) => a - b);