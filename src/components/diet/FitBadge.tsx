import { Badge } from "@mantine/core";
import { FIT_LABEL, type DietFit } from "@/data/diet-types";

const FIT_COLOR: Record<DietFit, string> = {
  high: "green",
  partial: "yellow",
  low: "orange",
  baseline: "gray",
};

/** "Traditional-food fit" label: High / Partial / Low, or "Typical modern diet" for the baseline. */
export default function FitBadge({ fit, size = "md" }: { fit: DietFit; size?: "sm" | "md" | "lg" }) {
  return (
    <Badge color={FIT_COLOR[fit]} variant="light" size={size}>
      {fit === "baseline" ? FIT_LABEL[fit] : `Traditional-food fit: ${FIT_LABEL[fit].replace(" fit", "")}`}
    </Badge>
  );
}