"use client";

import { useState } from "react";
import { Box, Paper, Select, Stack, Text, Title } from "@mantine/core";
import type { Food, NutrientDef } from "@/data/types";
import { BEST, sourceOptions } from "@/lib/datasets";
import { isIllustrative, resolveNutrients, resolveSections } from "@/lib/nutrition";
import NutrientSection from "./NutrientSection";

interface Props {
  food: Food;
  defs: NutrientDef[];
}

/**
 * The full nutrient list. Default: every nutrient we have, each from the best
 * available source. The dropdown (shown when the food has more than one
 * dataset) limits the list to a single source.
 */
export default function FoodNutrition({ food, defs }: Props) {
  const [choice, setChoice] = useState(BEST);
  const options = sourceOptions(food);
  const active = options.some((o) => o.value === choice) ? choice : BEST;

  const rows = resolveNutrients(food, defs, active);
  const sections = resolveSections(food, defs, active);
  const illustrative = isIllustrative(rows);
  const bases = new Set(rows.filter((r) => r.basis && (r.amount !== null || r.level)).map((r) => r.basis));
  const basisText = bases.size > 1 || (bases.size === 1 && !bases.has("per_100g")) ? "Amounts as reported by each source." : "Per 100 g.";

  return (
    <Box>
      <Title order={2} fz="lg">Nutrition facts</Title>
      <Text fz="xs" c="dimmed" mb="xs">
        {basisText} Percentages are of the US FDA Daily Value where one exists. Nutrients with no data are hidden.
        {illustrative && " Some values are illustrative, not verified."}
      </Text>

      {food.datasets.length > 1 && (
        <Select
          label="Data source"
          data={options}
          value={active}
          allowDeselect={false}
          onChange={(v) => v && setChoice(v)}
          mb="sm"
        />
      )}

      {sections.length === 0 ? (
        <Paper withBorder radius="md" p="md">
          <Text fz="sm" c="dimmed">No nutrient data has been published for this food yet.</Text>
        </Paper>
      ) : (
        <Stack gap="sm">
          {sections.map((s) => (
            <NutrientSection key={s.id} section={s} />
          ))}
        </Stack>
      )}
    </Box>
  );
}