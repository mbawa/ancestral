import type { Classification, InterpretationLevel } from "@/data/types";

export const LEVEL_LABEL: Record<InterpretationLevel, string> = {
  high: "High",
  moderate: "Moderate",
  low: "Low",
  trace: "Trace",
  none: "None",
};

/** Colour always comes from the nutrient's classification, never from the food. */
export function classificationColor(c: Classification): string {
  return c === "desirable" ? "green" : c === "undesirable" ? "red" : "gray";
}

export function pillStyle(level: InterpretationLevel, c: Classification): { color: string; variant: "filled" | "light" | "outline" } {
  const color = classificationColor(c);
  if (level === "none") return { color: "gray", variant: "outline" };
  if (level === "high") return { color, variant: "filled" };
  if (level === "trace") return { color, variant: "outline" };
  return { color, variant: "light" };
}