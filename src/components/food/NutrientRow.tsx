import { Badge, Box, Group, Stack, Text } from "@mantine/core";
import type { ResolvedNutrient } from "@/data/types";
import { formatAmount, formatPercent } from "@/lib/nutrition";
import { LEVEL_LABEL, pillStyle } from "./level-style";
import SourceMarker from "./SourceMarker";

/** One property/value row. Raw amount first; reference % and pill are secondary. */
export default function NutrientRow({ row }: { row: ResolvedNutrient }) {
  const { def, amount, level, percentOfReference, referenceLabel } = row;
  const pill = level ? pillStyle(level, def.classification) : null;

  return (
    <Group justify="space-between" align="flex-start" wrap="nowrap" gap="md" py={10}>
      <Box style={{ minWidth: 0 }}>
        <Group gap={4} wrap="nowrap">
          <Text fz="sm">{def.name}</Text>
          {row.fromPrimary === false && <SourceMarker row={row} />}
        </Group>
        {def.upperLimit && (
          <Text fz="xs" c="dimmed" mt={2}>
            {def.upperLimit.note}
          </Text>
        )}
      </Box>
      <Stack gap={2} align="flex-end" style={{ flexShrink: 0 }}>
        <Group gap={6} wrap="nowrap" justify="flex-end">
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
          <Text fz="xs" c="dimmed">
            {formatPercent(percentOfReference)} {referenceLabel}
          </Text>
        )}
      </Stack>
    </Group>
  );
}