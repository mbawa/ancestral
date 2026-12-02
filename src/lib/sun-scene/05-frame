// =============================================================================
// 05-frame.ts — turns (day constants, slider minutes, cloud) into CSS variables.
// -----------------------------------------------------------------------------
// Two rates:
//   buildDayFrame()  slow inputs (date, place, direction, biome): once per change.
//   frameAt()        fast input (slider minutes): pure, ≈ 0.1 ms, no React, no allocation
//                    beyond one small record. Same inputs → same output, always.
// The renderer only writes the returned variables onto the scene element.
// =============================================================================

import { localClockToUtc } from "../vitd/01-solar";
import { adjustLab, hexToLab, labToHex, mixLab, type Lab } from "./color";
import { CLOUD_AMOUNT, CLOUD_EFFECT, CURVES, GLOW_FRONT, GLOW_POS_CLAMP, SHADOW, SUN_LOOK } from "./constants";
import { clamp, smoothstep } from "./math";
import { BIOMES, type BiomeConfig, type BiomeId } from "./biomes";
import { solarPosition, type SolarPosition } from "./01-solar-position";
import { chooseHeading, horizonYFraction, placeSun, shouldMirror, type HeadingMode, type Placement } from "./02-view";
import { shadowParams, type ShadowParams } from "./03-shadow";
import { lightState, type LightState } from "./04-light";

export type CloudKey = keyof typeof CLOUD_AMOUNT;

export interface DayFrame {
  date: string;
  timeZone: string;
  latitude: number;
  longitude: number;
  heading: 0 | 180;
  mirror: boolean;
  biome: BiomeConfig;
}

export function buildDayFrame(args: {
  date: string;
  timeZone: string;
  latitude: number;
  longitude: number;
  isRtl: boolean;
  biome?: BiomeId;
  headingMode?: HeadingMode;
}): DayFrame {
  const noon = localClockToUtc(args.date, "12:00", args.timeZone);
  const dec = solarPosition(noon, args.latitude, args.longitude).declinationDeg;
  const heading = chooseHeading(args.latitude, dec, args.headingMode);
  return {
    date: args.date,
    timeZone: args.timeZone,
    latitude: args.latitude,
    longitude: args.longitude,
    heading,
    mirror: shouldMirror(heading, args.isRtl),
    biome: BIOMES[args.biome ?? "temperateMeadow"],
  };
}

export interface FrameState {
  sun: SolarPosition;
  placement: Placement;
  light: LightState;
  shadow: ShadowParams;
}

const hhmm = (minutes: number): string => {
  const m = clamp(Math.round(minutes), 0, 1439);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const n = (v: number): string => v.toFixed(4);

function skyAt(knots: BiomeConfig["skyKnots"], el: number): { top: Lab; mid: Lab; horizon: Lab } {
  const first = knots[0];
  const last = knots[knots.length - 1];
  if (el <= first.el) return { top: hexToLab(first.top), mid: hexToLab(first.mid), horizon: hexToLab(first.horizon) };
  if (el >= last.el) return { top: hexToLab(last.top), mid: hexToLab(last.mid), horizon: hexToLab(last.horizon) };
  let i = 0;
  while (knots[i + 1].el < el) i++;
  const a = knots[i];
  const b = knots[i + 1];
  const t = smoothstep(a.el, b.el, el);
  return {
    top: mixLab(hexToLab(a.top), hexToLab(b.top), t),
    mid: mixLab(hexToLab(a.mid), hexToLab(b.mid), t),
    horizon: mixLab(hexToLab(a.horizon), hexToLab(b.horizon), t),
  };
}

export function frameAt(
  day: DayFrame,
  minutes: number,
  cloudKey: CloudKey = "clear",
): { vars: Record<string, string>; state: FrameState } {
  const cloud = CLOUD_AMOUNT[cloudKey];
  const utc = localClockToUtc(day.date, hhmm(minutes), day.timeZone);
  const sun = solarPosition(utc, day.latitude, day.longitude);
  const placement = placeSun(sun.elevationDeg, sun.azimuthDeg, day.heading, day.mirror);
  const light = lightState(sun.elevationDeg, cloud);
  const shadow = shadowParams(sun.elevationDeg, sun.azimuthDeg, day.heading, day.mirror);

  // ---- sky (cloud desaturates and dims it) ---------------------------------------------
  const sky = skyAt(day.biome.skyKnots, sun.elevationDeg);
  const skyAdj = { chroma: 1 - CLOUD_EFFECT.desaturate * cloud, lightness: 1 - 0.1 * cloud };
  const top = adjustLab(sky.top, skyAdj);
  const mid = adjustLab(sky.mid, skyAdj);
  const hor = adjustLab(sky.horizon, skyAdj);

  // ---- sun, glow, rays -----------------------------------------------------------------
  const front = smoothstep(GLOW_FRONT.noneDeg, GLOW_FRONT.fullDeg, placement.offAxisDeg);
  const edge = Math.min(placement.x, 1 - placement.x, placement.y, 1 - placement.y);
  const discOpacity =
    smoothstep(-0.5, 1.5, sun.elevationDeg) * smoothstep(-0.06, 0.02, edge) * (placement.offAxisDeg < 100 ? 1 : 0);
  const gx = clamp(placement.x, GLOW_POS_CLAMP.min, GLOW_POS_CLAMP.max);
  const gy = clamp(placement.y, GLOW_POS_CLAMP.min, GLOW_POS_CLAMP.max);

  // ---- overlay: warm at golden hour, cool/dark at dusk, one translucent layer ----------
  const duskA = CURVES.dusk.maxAlpha * (1 - light.ambient);
  const warmA = CURVES.warm.maxAlpha * light.warmth;
  const overlayLab = mixLab(hexToLab(CURVES.warm.color), hexToLab(CURVES.dusk.color), duskA / (duskA + warmA + 1e-6));
  const [or, og, ob] = (() => {
    const hex = labToHex(overlayLab);
    const v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  })();

  const vars: Record<string, string> = {
    "--ss-horizon-pct": `${(horizonYFraction() * 100).toFixed(2)}%`,
    "--ss-sky-top": labToHex(top),
    "--ss-sky-mid": labToHex(mid),
    "--ss-sky-hor": labToHex(hor),
    "--ss-sun-x": n(placement.x),
    "--ss-sun-y": n(placement.y),
    "--ss-glow-x": n(gx),
    "--ss-glow-y": n(gy),
    "--ss-disc-size": n(SUN_LOOK.discRadius * 2),
    "--ss-disc-opacity": n(discOpacity),
    "--ss-sun-rgb": light.discRgb.join(" "),
    "--ss-glow": n(light.glow * front),
    "--ss-glow-size": n(light.glowRadius * 2),
    "--ss-ray-opacity": n(light.rays * front),
    "--ss-ray-period": `${(360 / SUN_LOOK.rayCount).toFixed(3)}deg`,
    "--ss-ray-rot": n(sun.hourAngleDeg * SUN_LOOK.rayRotation),
    "--ss-sh-c": n(-shadow.dx),
    "--ss-sh-d": n(-shadow.dy),
    "--ss-shadow-opacity": n(SHADOW.maxOpacity * shadow.strength * (0.35 + 0.65 * light.sunLight)),
    "--ss-shadow-color": SHADOW.color,
    "--ss-overlay": `rgb(${or} ${og} ${ob} / ${n(Math.min(0.6, duskA + warmA))})`,
  };

  // ---- biome colour roles, lit by the current light -----------------------------------
  for (const [role, spec] of Object.entries(day.biome.roles)) {
    const k = (response: number | undefined) => response ?? 1;
    let lab = adjustLab(hexToLab(spec.base), {
      lightness: 1 + (light.brightness - 1) * k(spec.light),
      chroma: 1 + (light.chroma - 1) * k(spec.chroma),
      warmHueTo: CURVES.warmHue,
      warmAmount: light.warmth * CURVES.warmHueShift * k(spec.warm),
    });
    if (spec.haze) lab = mixLab(lab, hor, spec.haze);
    vars[`--ss-${role}`] = labToHex(lab);
  }

  return { vars, state: { sun, placement, light, shadow } };
}