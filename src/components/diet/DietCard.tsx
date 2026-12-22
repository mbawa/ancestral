import Link from "next/link";
import { Box, Paper, Text } from "@mantine/core";
import type { Diet } from "@/data/diet-view-types";
import DietImage from "./DietImage";
import FitBadge from "./FitBadge";

/** Wide image, name, one-line description and the traditional-food fit label. */
export default function DietCard({ diet }: { diet: Diet }) {
  return (
    <Link href={`/diets/${diet.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
      <Paper withBorder radius="md" p="xs" h="100%">
        <Box style={{ aspectRatio: "16 / 9", borderRadius: "var(--mantine-radius-sm)" }}>
          <DietImage slug={diet.slug} name={diet.name} sizes="(min-width: 48em) 300px, 90vw" />
        </Box>
        <Text fz="lg" fw={700} mt={8} lh={1.2}>
          {diet.name}
        </Text>
        {diet.tagline && (
          <Text fz="sm" c="dimmed" mt={2} lh={1.35} lineClamp={3}>
            {diet.tagline}
          </Text>
        )}
        <Box mt={8}>
          <FitBadge fit={diet.fit} size="sm" />
        </Box>
      </Paper>
    </Link>
  );
}