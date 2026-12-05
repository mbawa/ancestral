import { Box, Group, Paper, Stack } from "@mantine/core";
import type { Food } from "@/data/types";
import { resolveHighlights } from "@/lib/nutrition";
import FoodHighlight from "./FoodHighlight";
import FoodImage from "./FoodImage";

/** Image left, up to three highlights right. Same two-column layout on mobile and desktop. */
export default function FoodHero({ food }: { food: Food }) {
  const highlights = resolveHighlights(food);
  return (
    <Paper withBorder radius="md" p={{ base: "xs", sm: "md" }}>
      <Group wrap="nowrap" align="stretch" gap="md">
        <Box w={{ base: 128, sm: 240 }} style={{ flexShrink: 0, aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-md)" }}>
          <FoodImage food={food} sizes="(min-width: 48em) 240px, 128px" priority showCaption />
        </Box>
        <Stack justify="center" gap="sm" style={{ flex: 1, minWidth: 0 }}>
          {highlights.map((h) => (
            <FoodHighlight key={h.def.id} item={h} />
          ))}
        </Stack>
      </Group>
    </Paper>
  );
}