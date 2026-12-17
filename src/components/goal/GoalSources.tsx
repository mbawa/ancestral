import { Paper, Stack, Text, Title } from "@mantine/core";
import type { Goal, GoalSource } from "@/data/goal-types";

/** Every source used by the goal's entries, once each, with how many habits it backs. */
export default function GoalSources({ goal }: { goal: Goal }) {
  const bySlug = new Map<string, { source: GoalSource; count: number }>();
  for (const e of goal.entries) {
    for (const s of e.sources) {
      const cur = bySlug.get(s.slug);
      if (cur) cur.count++;
      else bySlug.set(s.slug, { source: s, count: 1 });
    }
  }
  const list = [...bySlug.values()].sort((a, b) => a.source.tier - b.source.tier || b.count - a.count);
  if (list.length === 0) return null;

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Title order={2} fz="lg">Sources on this page</Title>
        {list.map(({ source: s, count }) => (
          <Stack key={s.slug} gap={2}>
            <Text fz="sm" fw={600}>
              {s.url ? <a href={s.url} rel="noopener noreferrer">{s.title}</a> : s.title}
              {s.year ? ` (${s.year})` : ""}
            </Text>
            {s.authorOrOrg && <Text fz="xs" c="dimmed">{s.authorOrOrg}</Text>}
            <Text fz="xs" c="dimmed">Backs {count} {count === 1 ? "habit" : "habits"} here</Text>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}