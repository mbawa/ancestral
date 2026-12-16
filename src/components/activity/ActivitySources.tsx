import { Badge, Group, Paper, Stack, Text, Title } from "@mantine/core";
import type { ActivitySource } from "@/data/activity-types";

const TIER_LABEL: Record<number, string> = {
  1: "Reference database",
  2: "Primary study",
  3: "Review or report",
  4: "Producer or website",
  9: "Placeholder",
};

/** Real sources first; a "sources pending" notice while any statement is only covered by the placeholder. */
export default function ActivitySources({ sources }: { sources: ActivitySource[] }) {
  const placeholders = sources.filter((s) => s.sourceType === "internal_placeholder");
  const real = sources.filter((s) => s.sourceType !== "internal_placeholder");

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Group justify="space-between" align="center">
          <Title order={2} fz="lg">Sources</Title>
          {placeholders.length > 0 && <Badge color="orange" variant="light">Sources pending</Badge>}
        </Group>

        {sources.length === 0 && <Text fz="sm" c="dimmed">No sources have been published for this activity yet.</Text>}

        {real.map((s) => (
          <Stack key={s.id} gap={2}>
            <Text fz="sm" fw={600}>
              {s.url ? <a href={s.url} rel="noopener noreferrer">{s.title}</a> : s.title}
              {s.year ? ` (${s.year})` : ""}
            </Text>
            {s.authorOrOrg && <Text fz="xs" c="dimmed">{s.authorOrOrg}</Text>}
            {s.note && <Text fz="sm">{s.note}</Text>}
            <Text fz="xs" c="dimmed">
              {TIER_LABEL[s.tier] ?? "Source"}
              {s.locator ? ` · ${s.locator}` : ""}
            </Text>
          </Stack>
        ))}

        {placeholders.map((s) => (
          <Stack key={s.id} gap={2}>
            <Text fz="sm" fw={600}>{s.title}</Text>
            <Text fz="sm">
              This page is a plain-language summary written for the prototype. Statements that do not cite a source
              above are not yet linked to published sources.
            </Text>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}