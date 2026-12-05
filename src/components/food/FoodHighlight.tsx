import { Box, Group, Text, ThemeIcon } from "@mantine/core";
import { formatNumber } from "@/lib/nutrition";
import type { ResolvedNutrient } from "@/data/types";
import { NUTRIENT_ICONS } from "./icons";

export default function FoodHighlight({ item }: { item: ResolvedNutrient }) {
  const Icon = NUTRIENT_ICONS[item.def.iconKey];
  return (
    <Group gap="xs" wrap="nowrap" align="center">
      <ThemeIcon variant="light" color="green" size={36} radius="md">
        <Icon size={20} stroke={1.8} />
      </ThemeIcon>
      <Box>
        <Text component="div" fw={700} lh={1.1} fz={{ base: 22, sm: 28 }}>
          {formatNumber(item.amount!)}
          <Text component="span" fw={500} c="dimmed" fz={{ base: "xs", sm: "sm" }} ml={3}>
            {item.def.unit}
          </Text>
        </Text>
        <Text fz="xs" c="dimmed" lh={1.2}>
          {item.def.name}
        </Text>
      </Box>
    </Group>
  );
}