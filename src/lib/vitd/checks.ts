// Dependency-free regression checks (no test framework needed).
// Covers: time-zone/DST conversion, solar geometry, model behaviour, day window,
// sun adaptation and higher targets.
// NOTE: the "pinned scenarios" section freezes CURRENT engine outputs (±1 minute) to
// catch accidental changes. It is a regression guard, NOT scientific validation.
import assert from "node:assert/strict";
import { calculateExposure, getDayWindow } from "./index";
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
const num = (x: number | null): number => {
  assert.notEqual(x, null);
  return x as number;
};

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

// ---- Sun adaptation and higher targets ---------------------------------------------
// Bauchi-area coordinates, solar-noon start (flat sun), Type 1, 40% skin.
const bauchi: ExposureInput = {
  latitude: 11.51,
  longitude: 10.43,
  timeZone: "Africa/Lagos",
  date: "2026-11-30",
  localTime: "12:20",
  skinType: 1,
  bodyAreaFraction: 0.4,
};
check("Sun-adapted: burn limit ×1.4, minutes to target unchanged", () => {
  const a = calculateExposure({ ...bauchi, targetIU: 1000 });
  const b = calculateExposure({ ...bauchi, targetIU: 1000, sunAdapted: true });
  assert.ok(Math.abs(mins(a) - mins(b)) < 1e-9);
  const ratio = num(b.safeMinutes) / num(a.safeMinutes);
  assert.ok(ratio > 1.37 && ratio < 1.43, `ratio ${ratio.toFixed(3)}`);
});
check("Higher targets: 5,000 and 10,000 IU are 'unsafe' for Type 1 at Bauchi noon", () => {
  for (const t of [5000, 10000]) {
    const r = calculateExposure({ ...bauchi, targetIU: t });
    assert.equal(r.status, "unsafe");
    assert.ok(r.iuAtStop > 1000 && r.iuAtStop < 3000, `IU at limit ${r.iuAtStop}`);
  }
});

// ---- Sun-angle signal for the UI ------------------------------------------------
check("sunQuality: good at Abuja noon", () => assert.equal(noon.sunQuality, "good"));
check("sunQuality: none before sunrise (Abuja 06:30)", () => {
  const r = calculateExposure({ ...base, localTime: "06:30" });
  assert.equal(r.sunQuality, "none");
  assert.equal(r.status, "no_uvb");
});
const london: ExposureInput = {
  ...base,
  latitude: 51.5,
  longitude: -0.12,
  timeZone: "Europe/London",
  date: "2026-12-21",
};
check("sunQuality: low at London midwinter noon", () => {
  const r = calculateExposure(london);
  assert.equal(r.sunQuality, "low");
  assert.ok(r.startSnapshot.solarElevationDeg < 20);
});

// ---- Sunrise boundary (design decision) -----------------------------------------
// A start time BEFORE usable UV returns no_uvb; we deliberately do NOT count forward
// through the dark period (it would produce impractical "start at dawn" numbers).
check("Sunrise boundary: 06:30 = no_uvb, 07:30 = low sun but not no_uvb", () => {
  assert.equal(calculateExposure({ ...base, localTime: "06:30" }).status, "no_uvb");
  const later = calculateExposure({ ...base, localTime: "07:30" });
  assert.notEqual(later.status, "no_uvb");
  assert.equal(later.sunQuality, "low");
});

// ---- Pinned scenarios (regression only; ±1 minute on the displayed value) --------
const june: ExposureInput = { ...base, date: "2026-06-21" };
function pinned(name: string, input: ExposureInput, expected: number) {
  check(`Pinned: ${name} ≈ ${expected} min`, () => {
    const r = calculateExposure(input);
    assert.equal(r.status, "ok");
    const d = r.minutesToTargetDisplay as number;
    assert.ok(Math.abs(d - expected) <= 1, `displayed ${d}`);
  });
}
pinned("Abuja 21 Jun noon, Type III", june, 4);
pinned("Abuja 21 Jun 9 AM", { ...june, localTime: "09:00" }, 12);
pinned("Abuja 21 Jun 3 PM", { ...june, localTime: "15:00" }, 7);
pinned("Abuja 21 Dec noon", { ...base, date: "2026-12-21" }, 6);
pinned("Abuja overcast noon", { ...june, cloudCover: "overcast" }, 12);
pinned("Abuja Type VI noon", { ...june, skinType: 6 }, 5);
pinned("Abuja age 50, BMI 32", { ...june, age: 50, weightKg: 98, heightCm: 175 }, 7);
pinned(
  "Equator 20 Mar noon",
  { ...base, latitude: 0, longitude: 0, timeZone: "UTC", date: "2026-03-20" },
  4,
);
check("Pinned: Abuja 21 Jun face & hands = unsafe", () =>
  assert.equal(calculateExposure({ ...june, bodyAreaFraction: 0.1 }).status, "unsafe"));
check("Pinned: London 21 Dec noon = insufficient", () =>
  assert.equal(calculateExposure(london).status, "insufficient"));

// ---- Day window ------------------------------------------------------------------
const abujaDay = getDayWindow({
  date: "2026-11-29",
  timeZone: "Africa/Lagos",
  latitude: 9.0765,
  longitude: 7.3986,
});
check("Day window: Abuja 29 Nov sunrise ≈ 6:30 and sunset ≈ 18:08", () => {
  const sr = num(abujaDay.sunriseMin);
  const ss = num(abujaDay.sunsetMin);
  assert.ok(sr >= 370 && sr <= 410, `sunrise ${sr}`);
  assert.ok(ss >= 1070 && ss <= 1110, `sunset ${ss}`);
  assert.equal(abujaDay.polar, "none");
});
check("Day window: Abuja good-sun window ≈ 9:06–15:32", () => {
  const s = num(abujaDay.goodStartMin);
  const e = num(abujaDay.goodEndMin);
  assert.ok(s >= 526 && s <= 566, `start ${s}`);
  assert.ok(e >= 912 && e <= 952, `end ${e}`);
});
check("Day window: London midwinter has daylight but no good-sun window", () => {
  const w = getDayWindow({
    date: "2026-12-21",
    timeZone: "Europe/London",
    latitude: 51.5,
    longitude: -0.12,
  });
  assert.equal(w.polar, "none");
  assert.equal(w.goodStartMin, null);
  assert.ok(num(w.sunriseMin) > 420 && num(w.sunriseMin) < 540);
});
check("Day window: Tromsø polar night (21 Dec) and midnight sun (21 Jun)", () => {
  const args = { timeZone: "Europe/Oslo", latitude: 69.65, longitude: 18.96 };
  assert.equal(getDayWindow({ ...args, date: "2026-12-21" }).polar, "night");
  assert.equal(getDayWindow({ ...args, date: "2026-06-21" }).polar, "day");
});

console.log(`\n${passed} checks passed${process.exitCode ? " — SOME FAILED" : ""}`);