// =============================================================================
// 01-solar-position.ts — sun elevation AND azimuth at an instant.
// -----------------------------------------------------------------------------
// The vitamin D engine (src/lib/vitd/01-solar.ts) only needs cos(SZA), so it has
// no azimuth. This file ADDS azimuth without touching that engine: it reuses the
// same declination / equation-of-time function and the same true-solar-time
// formula, so elevation here is identical to the engine's (checked in checks.ts).
//
// Azimuth: NOAA convention, degrees clockwise from NORTH (N=0, E=90, S=180, W=270).
//   az = atan2( sin H , cos H · sin φ − tan δ · cos φ ) + 180°
// [ASSUMPTION] No atmospheric refraction (same as the engine). Visual use only.
// =============================================================================

import { declinationAndEquationOfTime } from "../vitd/01-solar";

const DEG = Math.PI / 180;

export interface SolarPosition {
  /** Degrees above the horizon (negative = below). */
  elevationDeg: number;
  /** Degrees clockwise from north, 0..360. */
  azimuthDeg: number;
  declinationDeg: number;
  /** Solar hour angle in degrees (0 at solar noon, negative in the morning). */
  hourAngleDeg: number;
}

export function solarPosition(d: Date, latitudeDeg: number, longitudeDeg: number): SolarPosition {
  const { declinationRad, equationOfTimeMin } = declinationAndEquationOfTime(d);
  const utcMin = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + d.getUTCMilliseconds() / 60000;
  const tst = (((utcMin + equationOfTimeMin + 4 * longitudeDeg) % 1440) + 1440) % 1440;
  const H = (tst / 4 - 180) * DEG; // hour angle, 0 at solar noon, negative in the morning
  const lat = latitudeDeg * DEG;

  const sinEl = Math.sin(lat) * Math.sin(declinationRad) + Math.cos(lat) * Math.cos(declinationRad) * Math.cos(H);
  const elevationDeg = Math.asin(Math.min(1, Math.max(-1, sinEl))) / DEG;

  const az =
    Math.atan2(
      Math.sin(H),
      Math.cos(H) * Math.sin(lat) - Math.tan(declinationRad) * Math.cos(lat),
    ) /
      DEG +
    180;

  return { elevationDeg, azimuthDeg: ((az % 360) + 360) % 360, declinationDeg: declinationRad / DEG, hourAngleDeg: H / DEG };
}