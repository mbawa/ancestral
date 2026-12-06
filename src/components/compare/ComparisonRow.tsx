import { Badge, Box, Group, SimpleGrid, Stack, Text } from "@mantine/core";
import type { ResolvedNutrient } from "@/data/types";
import type { ComparisonRowData } from "@/lib/compare";
import { formatAmount, formatPercent } from "@/lib/nutrition";
import { classificationColor, LEVEL_LABEL, pillStyle } from "@/components/food/level-style";
import ComparisonBar from "./ComparisonBar";

interface CellProps {
  item: ResolvedNutrient;
  percent?: number;
  foodName: string;
}

/** One food's value in one row: amount, pill, reference %, bar. Shared by mobile and desktop. */
export function ValueCell({ item, percent, foodName }: CellProps) {
  const { def, amount, level, percentOfReference, referenceLabel } = item;
  const pill = level ? pillStyle(level, def.classification) : null;
  return (
    <Stack gap={4}>
      <Group gap={6} wrap="wrap">
        {amount === null ? (
          <Text fz="sm" c="dimmed">{level ? "Not quantified" : "No data"}</Text>
        ) : (
          <Text fz="sm" fw={600}>{formatAmount(amount, def.unit)}</Text>
        )}
        {pill && level && (
          <Badge size="sm" radius="sm" color={pill.color} variant={pill.variant}>
            {LEVEL_LABEL[level]}
          </Badge>
        )}
      </Group>
      {percentOfReference !== undefined && (
        <Text fz="xs" c="dimmed">{formatPercent(percentOfReference)} {referenceLabel}</Text>
      )}
      {percent !== undefined && (
        <ComparisonBar
          percent={percent}
          color={classificationColor(def.classification)}
          label={`${def.name}: ${foodName}`}
        />
      )}
    </Stack>
  );
}

interface RowProps {
  row: ComparisonRowData;
  nameA: string;
  nameB: string;
}

/** Mobile layout: full-width name, then two equal columns. */
export default function ComparisonRow({ row, nameA, nameB }: RowProps) {
  const { def } = row;
  return (
    <Box py={12}>
      <Text fz="sm" fw={600}>{def.name}</Text>
      {def.upperLimit && <Text fz="xs" c="dimmed" mt={2}>{def.upperLimit.note}</Text>}
      <SimpleGrid cols={2} spacing="md" mt={8}>
        <ValueCell item={row.a} percent={row.barA} foodName={nameA} />
        <ValueCell item={row.b} percent={row.barB} foodName={nameB} />
      </SimpleGrid>
      {row.difference && <Text fz="xs" c="dimmed" mt={8}>{row.difference}</Text>}
    </Box>
  );
}