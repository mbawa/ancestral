import { Badge, Group, Paper, Stack, Text, Title } from "@mantine/core";
import type { FoodDataset } from "@/data/types";
import { rankedDatasets } from "@/lib/datasets";

const TIER_LABEL: Record<number, string> = {
  1: "Reference database",
  2: "Primary study",
  3: "Review or report",
  4: "Producer or website",
  9: "Placeholder",
};

/** One entry per dataset: who reported the values, what they called the food, how closely it matches. */
export default function FoodSources({ datasets }: { datasets: FoodDataset[] }) {
  const ranked = rankedDatasets({ datasets } as Parameters<typeof rankedDatasets>[0]);
  const placeholders = ranked.filter((d) => d.sourceType === "internal_placeholder");
  const real = ranked.filter((d) => d.sourceType !== "internal_placeholder");

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <Title order={2} fz="lg">Sources and methodology</Title>
          {placeholders.length > 0 && (
            <Badge color="orange" variant="light">Illustrative data · not verified</Badge>
          )}
        </Group>

        {ranked.length === 0 && <Text fz="sm" c="dimmed">No sources have been published for this food yet.</Text>}

        {real.map((d) => (
          <Stack key={d.id} gap={2}>
            <Text fz="sm" fw={600}>
              {d.sourceUrl ? <a href={d.sourceUrl}>{d.sourceTitle}</a> : d.sourceTitle}
              {d.sourceYear ? ` (${d.sourceYear})` : ""}
            </Text>
            {d.sourceAuthor && <Text fz="xs" c="dimmed">{d.sourceAuthor}</Text>}
            <Text fz="xs" c="dimmed">
              {TIER_LABEL[d.sourceTier] ?? "Source"}
              {d.sourceFoodLabel ? ` · listed as "${d.sourceFoodLabel}"` : ""}
              {d.matchQuality !== "exact" ? ` · ${d.matchQuality} match to this food` : ""}
              {d.sampleNote ? ` · ${d.sampleNote}` : ""}
              {d.locator ? ` · ${d.locator}` : ""}
            </Text>
          </Stack>
        ))}

        {placeholders.map((d) => (
          <Stack key={d.id} gap={2}>
            <Text fz="sm" fw={600}>{d.sourceTitle}</Text>
            {d.sourceNotes && <Text fz="sm">{d.sourceNotes}</Text>}
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}