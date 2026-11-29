// Dependency-free regression checks (no test framework needed).
// Covers: time-zone/DST conversion, solar geometry, and model behaviour.
import assert from "node:assert/strict";
import { calculateExposure } from "./index";
import type { ExposureInput, ExposureResult } from "./index";
import { cosSolarZenith, localClockToUtc, solarZenithDeg } from "./01-solar";

let passed = 0;
function check(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log("PASS", name);
  } catch (e) {
    console.error("FAIL", name, "\n    ", (e as Error).message);
    process.exitCode = 1;
  }
}

const iso = (date: string, time: string, tz: string) =>
  localClockToUtc(date, time, tz).toISOString();

// ---- Time zones and DST ------------------------------------------------------
check("Lagos (UTC+1, no DST)", () =>
  assert.equal(iso("2026-06-21", "12:00", "Africa/Lagos"), "2026-06-21T11:00:00.000Z"));
check("London winter = UTC", () =>
  assert.equal(iso("2026-12-21", "12:00", "Europe/London"), "2026-12-21T12:00:00.000Z"));
check("London summer = UTC+1", () =>
  assert.equal(iso("2026-07-01", "12:00", "Europe/London"), "2026-07-01T11:00:00.000Z"));
check("London DST start day (29 Mar 2026)", () =>
  assert.equal(iso("2026-03-29", "12:00", "Europe/London"), "2026-03-29T11:00:00.000Z"));
check("London DST end day (25 Oct 2026)", () =>
  assert.equal(iso("2026-10-25", "12:00", "Europe/London"), "2026-10-25T12:00:00.000Z"));
check("New York DST start (8 Mar 2026)", () =>
  assert.equal(iso("2026-03-08", "12:00", "America/New_York"), "2026-03-08T16:00:00.000Z"));
check("New York DST end (1 Nov 2026)", () =>
  assert.equal(iso("2026-11-01", "12:00", "America/New_York"), "2026-11-01T17:00:00.000Z"));

// ---- Solar geometry -----------------------------------------------------------
check("Equinox noon at equator: sun nearly overhead", () => {
  const z = solarZenithDeg(cosSolarZenith(new Date("2026-03-20T12:00:00Z"), 0, 0));
  assert.ok(z < 3, `zenith ${z.toFixed(2)}°`);
});
check("June solstice noon at Tropic of Cancer: sun nearly overhead", () => {
  const z = solarZenithDeg(cosSolarZenith(new Date("2026-06-21T12:00:00Z"), 23.44, 0));
  assert.ok(z < 2.5, `zenith ${z.toFixed(2)}°`);
});
check("Midnight at lon 0: sun below horizon", () =>
  assert.ok(cosSolarZenith(new Date("2026-06-21T00:00:00Z"), 0, 0) < 0));

// ---- Model behaviour -----------------------------------------------------------
const base: ExposureInput = {
  latitude: 9.0765,
  longitude: 7.3986,
  timeZone: "Africa/Lagos",
  date: "2026-11-29",
  localTime: "12:00",
  skinType: 3,
  bodyAreaFraction: 0.4,
};
const mins = (r: ExposureResult) => {
  assert.notEqual(r.minutesToTarget, null, `status was ${r.status}`);
  return r.minutesToTarget as number;
};
const noon = calculateExposure(base);

check("Abuja noon: ok, 3–8 min, burn ceiling above minutes", () => {
  assert.equal(noon.status, "ok");
  assert.ok(mins(noon) > 3 && mins(noon) < 8, `minutes ${mins(noon)}`);
  assert.ok((noon.safeMinutes ?? 0) > mins(noon));
});
check("Darker skin needs more minutes (Type 6 > Type 1)", () =>
  assert.ok(
    mins(calculateExposure({ ...base, skinType: 6 })) >
      mins(calculateExposure({ ...base, skinType: 1 })),
  ));
check("Overcast needs more minutes than clear", () =>
  assert.ok(mins(calculateExposure({ ...base, cloudCover: "overcast" })) > mins(noon)));
check("Plateau: 40% and 100% area give identical minutes + flag", () => {
  const full = calculateExposure({ ...base, bodyAreaFraction: 1 });
  assert.ok(Math.abs(mins(full) - mins(noon)) < 1e-9);
  assert.equal(full.areaCappedByPlateau, true);
  assert.equal(noon.areaCappedByPlateau, true); // 0.4 > 0.35
});
check("Face & hands (10%) cannot reach 1000 IU before the ceiling at noon", () =>
  assert.equal(calculateExposure({ ...base, bodyAreaFraction: 0.1 }).minutesToTarget, null));
check("2000 IU takes ~2× the time of 1000 IU", () => {
  const ratio = mins(calculateExposure({ ...base, targetIU: 2000 })) / mins(noon);
  assert.ok(ratio > 1.8 && ratio < 2.1, `ratio ${ratio.toFixed(2)}`);
});
check("Age 50 adds ~52% (between +40% and +65%)", () => {
  const ratio = mins(calculateExposure({ ...base, age: 50 })) / mins(noon);
  assert.ok(ratio > 1.4 && ratio < 1.65, `ratio ${ratio.toFixed(2)}`);
});
check("Altitude 2000 m shortens the time", () =>
  assert.ok(mins(calculateExposure({ ...base, altitudeM: 2000 })) < mins(noon)));

// ---- Sun-angle signal for the UI ------------------------------------------------
check("sunQuality: good at Abuja noon", () => assert.equal(noon.sunQuality, "good"));
check("sunQuality: none before sunrise (Abuja 06:30)", () => {
  const r = calculateExposure({ ...base, localTime: "06:30" });
  assert.equal(r.sunQuality, "none");
  assert.equal(r.status, "no_uvb");
});
check("sunQuality: low at London midwinter noon", () => {
  const r = calculateExposure({
    ...base,
    latitude: 51.5,
    longitude: -0.12,
    timeZone: "Europe/London",
    date: "2026-12-21",
  });
  assert.equal(r.sunQuality, "low");
  assert.ok(r.startSnapshot.solarElevationDeg < 20);
});

console.log(`\n${passed} checks passed${process.exitCode ? " — SOME FAILED" : ""}`);