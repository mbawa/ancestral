import { Paper, Stack, Text, Title } from "@mantine/core";
import type { Diet, DietSourceView } from "@/data/diet-view-types";

/** Every source used on the diet page, once each. */
export default function DietSources({ diet }: { diet: Diet }) {
  const all: DietSourceView[] = [
    ...diet.sources,
    ...diet.entries.flatMap((e) => e.sources),
    ...diet.findings.flatMap((f) => f.sources),
  ];
  const unique = new Map<string, DietSourceView>();
  for (const s of all) if (!unique.has(s.slug)) unique.set(s.slug, s);
  const list = [...unique.values()].sort((a, b) => a.tier - b.tier);
  if (list.length === 0) return null;

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="sm">
        <Title order={2} fz="lg">Sources on this page</Title>
        {list.map((s) => (
          <Stack key={s.slug} gap={2}>
            <Text fz="sm" fw={600}>
              {s.url ? <a href={s.url} rel="noopener noreferrer">{s.title}</a> : s.title}
              {s.year ? ` (${s.year})` : ""}
            </Text>
            {s.authorOrOrg && <Text fz="xs" c="dimmed">{s.authorOrOrg}</Text>}
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}