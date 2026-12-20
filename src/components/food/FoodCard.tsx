import Link from "next/link";
import { Box, Paper, Text } from "@mantine/core";
import type { Food } from "@/data/types";
import FoodImage from "./FoodImage";

/** Square image, name and one-line tagline. Links to the food page. */
export default function FoodCard({ food }: { food: Food }) {
  return (
    <Link href={`/foods/${food.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
      <Paper withBorder radius="md" p="xs" h="100%">
        <Box style={{ aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-sm)" }}>
          <FoodImage food={food} sizes="(min-width: 48em) 200px, 45vw" />
        </Box>
        <Text fz="sm" fw={600} mt={8} lh={1.25} lineClamp={2}>
          {food.name}
        </Text>
        {food.tagline && (
          <Text fz="xs" c="dimmed" mt={2} lh={1.3} lineClamp={3}>
            {food.tagline}
          </Text>
        )}
      </Paper>
    </Link>
  );
}