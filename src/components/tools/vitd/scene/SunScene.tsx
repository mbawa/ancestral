"use client";

import "./sun-scene.css";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useDirection } from "@mantine/core";
import { buildDayFrame, frameAt, horizonYFraction } from "@/lib/sun-scene";
import type { BiomeId, CloudKey } from "@/lib/sun-scene";
import { ART } from "./art";

export interface SunSceneProps {
  /** Local calendar date at the location, "YYYY-MM-DD". */
  date: string;
  timeZone: string;
  latitude: number;
  longitude: number;
  /** Local clock minutes since midnight (the calculator's slider value). */
  minutes: number;
  cloudCover?: CloudKey;
  biome?: BiomeId;
}

const ART_HEIGHT = 80; // viewBox height of the art (width 100, aspect 0.8)

/**
 * Decorative sun/sky/landscape scene driven by the calculator's own date, place and
 * slider minutes. Slow inputs rebuild a DayFrame; every slider move only writes CSS
 * variables in a layout effect. The artwork is static and never re-renders.
 */
export default function SunScene({
  date,
  timeZone,
  latitude,
  longitude,
  minutes,
  cloudCover = "clear",
  biome = "temperateMeadow",
}: SunSceneProps) {
  const { dir } = useDirection();
  const isRtl = dir === "rtl";
  const ref = useRef<HTMLDivElement>(null);

  const day = useMemo(
    () => buildDayFrame({ date, timeZone, latitude, longitude, isRtl, biome }),
    [date, timeZone, latitude, longitude, isRtl, biome],
  );

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { vars } = frameAt(day, minutes, cloudCover);
    for (const key in vars) el.style.setProperty(key, vars[key]);
  }, [day, minutes, cloudCover]);

  const Art = ART[biome];

  return (
    <div ref={ref} className="ss-scene" aria-hidden="true">
      <div className="ss-layer ss-sky" />
      <div className="ss-layer">
        <div className="ss-rays" />
        <div className="ss-glow" />
        <div className="ss-disc" />
      </div>
      <Art horizonY={horizonYFraction() * ART_HEIGHT} />
      <div className="ss-layer ss-overlay" />
    </div>
  );
}