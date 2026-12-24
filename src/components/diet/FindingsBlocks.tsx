import { Badge, Group, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { BASIS_LABEL, COMMUNITY_BASES, RESEARCH_BASES, type FindingKind } from "@/data/diet-types";
import type { DietFindingView } from "@/data/diet-view-types";

const KIND: Record<FindingKind, { label: string; color: string }> = {
  benefit: { label: "Benefit", color: "green" },
  risk: { label: "Risk", color: "red" },
  unknown: { label: "Not known yet", color: "gray" },
    context: { label: "Background", color: "blue" },
};

function Block({ title, subtitle, findings }: { title: string; subtitle: string; findings: DietFindingView[] }) {
  return (
    <Paper withBorder radius="md" p="md" h="100%">
      <Title order={3} fz="lg">{title}</Title>
      <Text fz="xs" c="dimmed" mb="sm">{subtitle}</Text>
      <Stack gap="md">
        {findings.length === 0 && <Text fz="sm" c="dimmed">Nothing published yet.</Text>}
        {findings.map((f) => (
          <Stack key={f.id} gap={4}>
            <Group gap={6}>
              <Badge size="sm" color={KIND[f.kind].color} variant="light">{KIND[f.kind].label}</Badge>
              <Badge size="sm" variant="outline" color="gray">{BASIS_LABEL[f.basis]}</Badge>
            </Group>
            <Text fz="sm">{f.text}</Text>
            {f.sources.map((s) => (
              <Text key={s.id} fz="xs" c="dimmed">
                Source: {s.url ? <a href={s.url} rel="noopener noreferrer">{s.title}</a> : s.title}
                {s.year ? ` (${s.year})` : ""}
              </Text>
            ))}
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

/** Two equal blocks with the same layout. Neither is graded against the other. */
export default function FindingsBlocks({ findings }: { findings: DietFindingView[] }) {
  const research = findings.filter((f) => RESEARCH_BASES.includes(f.basis));
  const community = findings.filter((f) => COMMUNITY_BASES.includes(f.basis));
  return (
    <Stack gap="sm">
      <Title order={2} fz="xl">What we know</Title>
      <Text fz="sm" c="dimmed">
        Two views, shown side by side with equal weight. Research can test cause. Reports from followers and traditions
        show what people experience, but cannot show cause. We do not grade diets against each other.
      </Text>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <Block title="What research shows" subtitle="Controlled trials, observational studies, guidelines" findings={research} />
        <Block title="What followers and traditions report" subtitle="Follower surveys and traditional records" findings={community} />
      </SimpleGrid>
    </Stack>
  );
}