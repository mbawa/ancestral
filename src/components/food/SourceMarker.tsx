"use client";

import { ActionIcon, Popover, Stack, Text } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import type { ResolvedNutrient } from "@/data/types";
import { formatAmount } from "@/lib/nutrition";
import { LEVEL_LABEL } from "./level-style";

/**
 * Tiny marker shown only on rows whose value comes from a source other than
 * the food's main one. Tap to see the source and any other reported values.
 */
export default function SourceMarker({ row }: { row: ResolvedNutrient }) {
  if (!row.sourceTitle) return null;
  const alternatives = row.alternatives ?? [];
  return (
    <Popover width={260} position="bottom" withArrow shadow="md">
      <Popover.Target>
        <ActionIcon variant="subtle" color="gray" size="xs" aria-label={`Source for ${row.def.name}`}>
          <IconInfoCircle size={14} />
        </ActionIcon>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap={6}>
          <Text fz="xs" c="dimmed">Shown value comes from</Text>
          <Text fz="sm" fw={600}>{row.sourceTitle}</Text>
          {alternatives.length > 0 && (
            <>
              <Text fz="xs" c="dimmed" mt={4}>Also reported</Text>
              {alternatives.map((a) => (
                <Text key={a.sourceSlug} fz="xs">
                  {a.amount !== null
                    ? formatAmount(a.amount, row.def.unit)
                    : a.level
                      ? LEVEL_LABEL[a.level]
                      : "No amount"}
                  {" · "}
                  {a.sourceTitle}
                </Text>
              ))}
            </>
          )}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}