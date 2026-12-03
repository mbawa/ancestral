"use client";

import "./sun-scene.css";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useDirection } from "@mantine/core";
import { VIEW, buildDayFrame, frameAt, horizonYFraction } from "@/lib/sun-scene";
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
  /** Foreground content laid over the scene (the result text). Stays real, selectable DOM. */
  children?: ReactNode;
}

/**
 * Sun/sky/landscape scene driven by the calculator's own date, place and slider minutes.
 * Slow inputs rebuild a DayFrame; every slider move only writes CSS variables in a layout
 * effect. The artwork is static and never re-renders. `children` are drawn on top.
 */
export default function SunScene({
  date,
  timeZone,
  latitude,
  longitude,
  minutes,
  cloudCover = "clear",
  biome = "temperateMeadow",
  children,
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
  const artHeight = VIEW.aspect * 100;

  return (
    <div ref={ref} className="ss-scene" style={{ aspectRatio: `1 / ${VIEW.aspect}` }}>
      <div className="ss-layer ss-sky" aria-hidden="true" />
      <div className="ss-layer" aria-hidden="true">
        <div className="ss-rays" />
        <div className="ss-glow" />
        <div className="ss-disc" />
      </div>
      <Art horizonY={horizonYFraction() * artHeight} height={artHeight} />
      <div className="ss-layer ss-overlay" aria-hidden="true" />
      {children}
    </div>
  );
}