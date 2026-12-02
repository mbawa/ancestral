// Oklab / OKLCH helpers. Colours are interpolated in Oklab so mid-transitions stay clean.
import { DEG, clamp } from "./math";

export type Lab = [number, number, number];

const toLin = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c: number): number => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function hexToLab(hex: string): Lab {
  const n = parseInt(hex.slice(1), 16);
  const r = toLin(((n >> 16) & 255) / 255);
  const g = toLin(((n >> 8) & 255) / 255);
  const b = toLin((n & 255) / 255);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function labToRgb([L, a, b]: Lab): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [r, g, bl].map((v) => Math.round(clamp(toSrgb(clamp(v, 0, 1)), 0, 1) * 255)) as [number, number, number];
}

export function labToHex(lab: Lab): string {
  const [r, g, b] = labToRgb(lab);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

export function mixLab(x: Lab, y: Lab, t: number): Lab {
  return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
}

export interface Adjust {
  lightness?: number; // multiplier on L
  chroma?: number; // multiplier on chroma
  warmHueTo?: number; // OKLCH hue (deg) to pull toward
  warmAmount?: number; // 0..1 how far along the shortest arc
}

export function adjustLab(lab: Lab, o: Adjust): Lab {
  const L = lab[0] * (o.lightness ?? 1);
  let C = Math.hypot(lab[1], lab[2]) * (o.chroma ?? 1);
  let h = Math.atan2(lab[2], lab[1]) / DEG;
  if (o.warmHueTo !== undefined && o.warmAmount) {
    const d = ((((o.warmHueTo - h) % 360) + 540) % 360) - 180; // shortest signed arc
    h += d * o.warmAmount;
    C *= 1 + 0.25 * o.warmAmount; // warm light is slightly more saturated
  }
  return [L, C * Math.cos(h * DEG), C * Math.sin(h * DEG)];
}