// =============================================================================
// STEP 1 — SUN POSITION AND SOLAR TIME
// -----------------------------------------------------------------------------
// Method (VitaminDcalc §1): from latitude and date compute solar declination and
// solar zenith angle (SZA) for every minute. Clock time → true solar time using
// the IANA time zone (incl. DST), longitude and the Equation of Time.
//
// [ASSUMPTION] Their page does NOT name the declination / equation-of-time
// formulas. We use the NOAA general solar position equations (Fourier series
// after Spencer 1971). Accuracy ≈ 0.01–0.1°, far below what UVI needs.
// LIMITATIONS: no atmospheric refraction (irrelevant for UVB at SZA < 84°);
// the year-fraction uses the UTC date.
// =============================================================================

const DEG = Math.PI / 180;

// ---- 1a. Local clock time → UTC instant (handles DST via Intl) ---------------

function tzOffsetMinutes(utcMs: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = dtf.formatToParts(new Date(utcMs));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );
  return (asUtc - Math.floor(utcMs / 1000) * 1000) / 60000;
}

/** Convert a local wall-clock date+time in an IANA zone to a UTC Date. */
export function localClockToUtc(
  date: string, // "YYYY-MM-DD"
  time: string, // "HH:MM"
  timeZone: string,
): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const naive = Date.UTC(y, m - 1, d, hh, mm, 0);
  // Two passes so DST-transition days resolve correctly.
  let guess = naive - tzOffsetMinutes(naive, timeZone) * 60000;
  guess = naive - tzOffsetMinutes(guess, timeZone) * 60000;
  return new Date(guess);
}

// ---- 1b. Declination and Equation of Time (NOAA) ----------------------------

function dayOfYearUtc(d: Date): number {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  return Math.floor((d.getTime() - start) / 86400000); // 1..366
}

export function declinationAndEquationOfTime(d: Date): {
  declinationRad: number;
  equationOfTimeMin: number;
} {
  const hour =
    d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
  const g = ((2 * Math.PI) / 365) * (dayOfYearUtc(d) - 1 + (hour - 12) / 24);
  const equationOfTimeMin =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(g) -
      0.032077 * Math.sin(g) -
      0.014615 * Math.cos(2 * g) -
      0.040849 * Math.sin(2 * g));
  const declinationRad =
    0.006918 -
    0.399912 * Math.cos(g) +
    0.070257 * Math.sin(g) -
    0.006758 * Math.cos(2 * g) +
    0.000907 * Math.sin(2 * g) -
    0.002697 * Math.cos(3 * g) +
    0.00148 * Math.sin(3 * g);
  return { declinationRad, equationOfTimeMin };
}

// ---- 1c. cos(SZA) at an instant ----------------------------------------------

/**
 * cos of the solar zenith angle at instant `d` for a location.
 * True solar time = UTC time + EoT + 4 min/° × longitude(east+).
 * (Time zone/DST only matter when converting the user's CLOCK time to a UTC instant.)
 */
export function cosSolarZenith(
  d: Date,
  latitudeDeg: number,
  longitudeDeg: number,
): number {
  const { declinationRad, equationOfTimeMin } = declinationAndEquationOfTime(d);
  const utcMin =
    d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
  const tst = (((utcMin + equationOfTimeMin + 4 * longitudeDeg) % 1440) + 1440) % 1440;
  const hourAngle = (tst / 4 - 180) * DEG;
  const lat = latitudeDeg * DEG;
  return (
    Math.sin(lat) * Math.sin(declinationRad) +
    Math.cos(lat) * Math.cos(declinationRad) * Math.cos(hourAngle)
  );
}

export function solarZenithDeg(cosSza: number): number {
  return Math.acos(Math.min(1, Math.max(-1, cosSza))) / DEG;
}