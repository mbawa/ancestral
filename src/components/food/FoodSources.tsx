import { Badge, Group, Paper, Stack, Text, Title } from "@mantine/core";
import type { FoodSources as Sources } from "@/data/types";

export default function FoodSources({ sources }: { sources: Sources }) {
  const illustrative = sources.dataStatus === "illustrative";
  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="xs">
        <Group justify="space-between" align="center">
          <Title order={2} fz="lg">Sources and methodology</Title>
          <Badge color={illustrative ? "orange" : "green"} variant="light">
            {illustrative ? "Illustrative · not verified" : "Verified"}
          </Badge>
        </Group>
        <Text fz="sm"><b>Basis:</b> {sources.basis}</Text>
        <Text fz="sm">{sources.methodology}</Text>
        {sources.references.length > 0 && (
          <Stack gap={2}>
            {sources.references.map((r) => (
              <Text key={r.label} fz="sm">
                {r.url ? <a href={r.url}>{r.label}</a> : r.label}
              </Text>
            ))}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
}