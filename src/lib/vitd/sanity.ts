// Quick manual check — no test runner needed (tsx is already installed).
import { calculateExposure } from "./index";
import type { ExposureInput } from "./index";

const abuja: ExposureInput = {
  latitude: 9.0765,
  longitude: 7.3986,
  timeZone: "Africa/Lagos",
  date: "2026-11-29",
  localTime: "12:00",
  skinType: 3,
  bodyAreaFraction: 0.4,
};

console.log("--- Abuja, Type III, shorts & tee, 1000 IU, by start time ---");
for (const t of ["06:30", "08:00", "10:00", "12:00", "15:00", "16:30", "17:30"]) {
  const r = calculateExposure({ ...abuja, localTime: t });
  console.log(
    t,
    r.status.padEnd(12),
    "minutes:", r.minutesToTarget?.toFixed(1) ?? "-",
    "| safe limit:", r.safeMinutes?.toFixed(1) ?? "-",
    "| UVI:", r.startSnapshot.uviAmbient.toFixed(1),
    "| SZA:", r.startSnapshot.solarZenithDeg.toFixed(0),
  );
}

console.log("--- London, 21 Dec, noon (expect no_uvb or unsafe/insufficient) ---");
console.log(
  calculateExposure({
    ...abuja, latitude: 51.5, longitude: -0.12, timeZone: "Europe/London", date: "2026-12-21",
  }),
);

console.log("--- Skin type sweep at Abuja noon ---");
for (const s of [1, 2, 3, 4, 5, 6] as const) {
  const r = calculateExposure({ ...abuja, skinType: s });
  console.log("Type", s, "minutes:", r.minutesToTarget?.toFixed(1), "safe:", r.safeMinutes?.toFixed(1));
}