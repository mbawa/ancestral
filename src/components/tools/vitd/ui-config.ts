import { CLOTHING_PRESETS, TARGET_IU_OPTIONS } from "@/lib/vitd";
import type { DayWindow, FitzpatrickType } from "@/lib/vitd";

// ---- Time slider helpers ------------------------------------------------------------
// Slider value = local clock minutes since midnight. Range = sunrise→sunset rounded
// OUT to whole hours (see getDayWindow). Max is capped at 23:45 so "HH:MM" stays valid.
// Step: 5 minutes (≈2 px per step on a phone). Step size does not affect performance —
// the engine runs once per pointer event — but 1 minute would be too fine for touch.
export const SLIDER_STEP = 5;
export const DEFAULT_RANGE = { min: 360, max: 1080 }; // 6 AM–6 PM until location is known

export interface SliderRange {
  min: number;
  max: number;
}

export function sliderRange(w: DayWindow | null): SliderRange {
  if (!w || w.polar === "night" || w.sunriseMin === null || w.sunsetMin === null) {
    return DEFAULT_RANGE;
  }
  if (w.polar === "day") return { min: 0, max: 1425 };
  const min = Math.floor(w.sunriseMin / 60) * 60;
  let max = Math.min(1425, Math.ceil(w.sunsetMin / 60) * 60);
  if (max - min < 120) max = Math.min(1425, min + 120);
  return { min, max };
}

export function snap(value: number, range: SliderRange): number {
  const s = Math.round(value / SLIDER_STEP) * SLIDER_STEP;
  return Math.min(range.max, Math.max(range.min, s));
}

/** Start at "now" if the sun is up; otherwise at the middle of the good-sun window (or of the day). */
export function defaultMinutes(nowMin: number, range: SliderRange, w: DayWindow | null): number {
  let v: number;
  if (nowMin >= range.min && nowMin <= range.max) v = nowMin;
  else if (w && w.goodStartMin !== null && w.goodEndMin !== null) v = (w.goodStartMin + w.goodEndMin) / 2;
  else v = (range.min + range.max) / 2;
  return snap(v, range);
}

export function hourLabel(hour: number): string {
  return `${hour % 12 === 0 ? 12 : hour % 12} ${hour < 12 ? "AM" : "PM"}`;
}

export function formatClock(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function toHHMM(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

/** Hourly ticks; labels every 3 h on a long day, 2 h or 1 h on short ones (high latitudes). */
export function buildMarks(min: number, max: number): { value: number; label?: string }[] {
  const hours = (max - min) / 60;
  const step = hours >= 10 ? 3 : hours >= 6 ? 2 : 1;
  const marks: { value: number; label?: string }[] = [];
  for (let m = min; m <= max; m += 60) {
    const h = m / 60;
    marks.push(h % step === 0 ? { value: m, label: hourLabel(h) } : { value: m });
  }
  return marks;
}

// ---- "Now" in the LOCATION's time zone -----------------------------------------------
/** Local date ("YYYY-MM-DD") and minutes-since-midnight at the location for an instant. */
export function localNow(epochMinutes: number, timeZone: string): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(epochMinutes * 60000));
  const get = (t: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === t)?.value ?? "0";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
  };
}

// ---- Targets ----------------------------------------------------------------------
export const TARGETS: number[] = [...TARGET_IU_OPTIONS].sort((a, b) => a - b);

/** Compact labels so six targets fit on a phone: 600, 1k, 2k, 4k, 5k, 10k. */
export function targetLabel(n: number): string {
  return n >= 1000 ? `${n / 1000}k` : String(n);
}

// ---- Skin types -------------------------------------------------------------------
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