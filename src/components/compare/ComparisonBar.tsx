import { Progress } from "@mantine/core";

interface Props {
  /** 0-100, already scaled against the larger value of the row. */
  percent: number;
  /** Comes from the nutrient's classification, identical for both foods in a row. */
  color: string;
  label: string;
}

export default function ComparisonBar({ percent, color, label }: Props) {
  return <Progress value={percent} color={color} size="sm" radius="xl" aria-label={label} />;
}