// =============================================================================
// STEP 10 — DAY WINDOW (UI helper; NOT part of VitaminDcalc's method)
// -----------------------------------------------------------------------------
// Scans the local calendar day every 2 minutes and reports:
//   - sunrise / sunset as local clock minutes since midnight (sun above -0.833°,
//     the standard definition that includes refraction and the sun's radius),
//   - polar night / polar day cases,
//   - the "good sun" window: first/last time clear-sky UVI >= LOW_SUN_UVI_THRESHOLD
//     (same rule as sunQuality === "good" in the solver).
// Used by the UI to set the time slider range and show a "best window" line.
// LIMITATIONS: DST transition days (23/25 h) are handled by scanning between the two
// local midnights, but the clock-minute labels may be off by up to the transition
// hour on those days. Sunrise/sunset precision is ±2 minutes.
// If the solar day straddles local midnight (e.g. coordinates far from the device
// time zone), we fall back to the full 0–24 h range.
// =============================================================================

import { cosSolarZenith, localClockToUtc } from "./01-solar";
import { altitudeFactor, clearSkyUviSeaLevel } from "./02-uv-index";
import { LOW_SUN_UVI_THRESHOLD } from "./constants";

const SCAN_STEP_MIN = 2;
/** sin(-0.833°): sun's centre this far below the horizon = sunrise/sunset. */
const SUNRISE_COS = -0.01454;

export type PolarState = "none" | "night" | "day";

export interface DayWindow {
  polar: PolarState;
  /** Local clock minutes since midnight; null in polar night. */
  sunriseMin: number | null;
  sunsetMin: number | null;
  /** Window where clear-sky UVI >= 3; null if the sun never gets that high today. */
  goodStartMin: number | null;
  goodEndMin: number | null;
}

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

export function getDayWindow(args: {
  date: string; // local "YYYY-MM-DD"
  timeZone: string;
  latitude: number;
  longitude: number;
  altitudeM?: number;
}): DayWindow {
  const { date, timeZone, latitude, longitude } = args;
  const altFactor = altitudeFactor(args.altitudeM ?? 0);
  const stepMs = SCAN_STEP_MIN * 60000;

  const startMs = localClockToUtc(date, "00:00", timeZone).getTime();
  const endMs = localClockToUtc(addDays(date, 1), "00:00", timeZone).getTime();

  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  });
  const clockMin = (ms: number): number => {
    const parts = fmt.formatToParts(new Date(ms));
    const h = Number(parts.find((p) => p.type === "hour")?.value) % 24;
    const m = Number(parts.find((p) => p.type === "minute")?.value);
    return h * 60 + m;
  };

  let total = 0;
  let up = 0;
  let firstUp: number | null = null;
  let lastUp: number | null = null;
  let firstGood: number | null = null;
  let lastGood: number | null = null;

  for (let t = startMs; t < endMs; t += stepMs) {
    total++;
    const cos = cosSolarZenith(new Date(t), latitude, longitude);
    if (cos > SUNRISE_COS) {
      up++;
      if (firstUp === null) firstUp = t;
      lastUp = t;
    }
    if (clearSkyUviSeaLevel(cos) * altFactor >= LOW_SUN_UVI_THRESHOLD) {
      if (firstGood === null) firstGood = t;
      lastGood = t;
    }
  }

  let goodStartMin: number | null = null;
  let goodEndMin: number | null = null;
  if (firstGood !== null && lastGood !== null) {
    const s = clockMin(firstGood);
    const e = clockMin(lastGood + stepMs);
    if (e > s) {
      goodStartMin = s;
      goodEndMin = e;
    }
  }

  if (up === 0 || firstUp === null || lastUp === null) {
    return { polar: "night", sunriseMin: null, sunsetMin: null, goodStartMin: null, goodEndMin: null };
  }
  if (up === total) {
    return { polar: "day", sunriseMin: 0, sunsetMin: 1440, goodStartMin, goodEndMin };
  }

  let sunriseMin = firstUp === startMs ? 0 : clockMin(firstUp);
  let sunsetMin = lastUp >= endMs - stepMs ? 1440 : clockMin(lastUp + stepMs);
  if (sunsetMin <= sunriseMin) {
    sunriseMin = 0;
    sunsetMin = 1440;
  }
  return { polar: "none", sunriseMin, sunsetMin, goodStartMin, goodEndMin };
}