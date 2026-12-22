"use client";

import { useState } from "react";
import Link from "next/link";
import { ActionIcon, Badge, Box, Drawer, Group, Paper, SegmentedControl, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { IconInfoCircle } from "@tabler/icons-react";
import { LEVEL_LABEL, type DietLevel } from "@/data/diet-types";
import type { DietEntryView } from "@/data/diet-view-types";

const LEVEL_BADGE: Record<DietLevel, { color: string; variant: "filled" | "light" }> = {
  staple: { color: "green", variant: "filled" },
  regular: { color: "green", variant: "light" },
  occasional: { color: "teal", variant: "light" },
  limited: { color: "orange", variant: "light" },
  excluded: { color: "red", variant: "filled" },
};

function EntryRow({ entry, onOpen }: { entry: DietEntryView; onOpen: () => void }) {
  return (
    <Paper withBorder radius="md" p="sm">
      <Group wrap="nowrap" align="flex-start" gap="xs">
        <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
          <Group gap={6} wrap="wrap">
            <Link href={entry.href} style={{ color: "inherit", textDecoration: "none" }}>
              <Text fw={700} lh={1.2}>{entry.targetName}</Text>
            </Link>
            <Badge size="sm" color={LEVEL_BADGE[entry.level].color} variant={LEVEL_BADGE[entry.level].variant}>
              {LEVEL_LABEL[entry.level]}
            </Badge>
            {entry.prep.map((p) => (
              <Badge key={p} size="sm" variant="outline" color="gray">{p}</Badge>
            ))}
          </Group>
          {entry.note && <Text fz="sm">{entry.note}</Text>}
          {entry.members && (
            <Group gap={6}>
              {entry.members.map((m) => (
                <Link key={m.href} href={m.href} style={{ textDecoration: "none" }}>
                  <Badge variant="light" color="gray" style={{ cursor: "pointer" }}>{m.name}</Badge>
                </Link>
              ))}
            </Group>
          )}
        </Stack>
        <ActionIcon variant="subtle" size="lg" onClick={onOpen} aria-label={`Where this comes from: ${entry.targetName}`}>
          <IconInfoCircle size={22} />
        </ActionIcon>
      </Group>
    </Paper>
  );
}

function LevelGroups({ entries, levels, onOpen }: { entries: DietEntryView[]; levels: DietLevel[]; onOpen: (id: number) => void }) {
  return (
    <Stack gap="md">
      {levels.map((lvl) => {
        const rows = entries.filter((e) => e.level === lvl);
        if (rows.length === 0) return null;
        return (
          <Stack key={lvl} gap={6}>
            <Text fz="xs" fw={700} tt="uppercase" c="dimmed">{LEVEL_LABEL[lvl]} ({rows.length})</Text>
            {rows.map((e) => (
              <EntryRow key={e.id} entry={e} onOpen={() => onOpen(e.id)} />
            ))}
          </Stack>
        );
      })}
    </Stack>
  );
}

/**
 * Desktop: "Foods to eat" and "Foods to avoid" as two separate cards side by side (independent
 * heights, so it does not read as a comparison table). Phones: a two-tab switch, one list at a time.
 * Entries about activities and items go in a "Habits & gear" card below.
 */
export default function DietLists({ entries }: { entries: DietEntryView[] }) {
  const [tab, setTab] = useState<"eat" | "avoid">("eat");
  const [openId, setOpenId] = useState<number | null>(null);

  const eat = entries.filter((e) => e.section === "eat");
  const avoid = entries.filter((e) => e.section === "avoid");
  const habits = entries.filter((e) => e.section === "habits");
  const open = entries.find((e) => e.id === openId) ?? null;

  return (
    <Stack gap="md">
      <SegmentedControl
        hiddenFrom="sm"
        fullWidth
        value={tab}
        onChange={(v) => setTab(v as "eat" | "avoid")}
        data={[
          { value: "eat", label: `Foods to eat (${eat.length})` },
          { value: "avoid", label: `Foods to avoid (${avoid.length})` },
        ]}
      />

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <Box display={{ base: tab === "eat" ? "block" : "none", sm: "block" }}>
          <Paper withBorder radius="md" p="md" style={{ borderTop: "4px solid var(--mantine-color-green-6)" }}>
            <Title order={3} fz="lg" mb="sm">Foods to eat</Title>
            {eat.length === 0 ? <Text fz="sm" c="dimmed">Nothing listed.</Text> : (
              <LevelGroups entries={eat} levels={["staple", "regular", "occasional"]} onOpen={setOpenId} />
            )}
          </Paper>
        </Box>
        <Box display={{ base: tab === "avoid" ? "block" : "none", sm: "block" }}>
          <Paper withBorder radius="md" p="md" style={{ borderTop: "4px solid var(--mantine-color-red-6)" }}>
            <Title order={3} fz="lg" mb="sm">Foods to avoid</Title>
            {avoid.length === 0 ? <Text fz="sm" c="dimmed">Nothing listed.</Text> : (
              <LevelGroups entries={avoid} levels={["excluded", "limited"]} onOpen={setOpenId} />
            )}
          </Paper>
        </Box>
      </SimpleGrid>

      {habits.length > 0 && (
        <Paper withBorder radius="md" p="md">
          <Title order={3} fz="lg" mb="sm">Habits &amp; gear</Title>
          <LevelGroups entries={habits} levels={["staple", "regular", "occasional", "excluded", "limited"]} onOpen={setOpenId} />
        </Paper>
      )}

      <Drawer
        opened={open !== null}
        onClose={() => setOpenId(null)}
        position="bottom"
        size="75%"
        title={open ? open.targetName : ""}
        padding="md"
      >
        {open && (
          <Stack gap="md">
            <Group gap={6}>
              <Badge color={LEVEL_BADGE[open.level].color} variant={LEVEL_BADGE[open.level].variant}>{LEVEL_LABEL[open.level]}</Badge>
              {open.prep.map((p) => (
                <Badge key={p} variant="outline" color="gray">{p}</Badge>
              ))}
            </Group>
            {open.note && <Text>{open.note}</Text>}
            <Stack gap="sm">
              <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>Where this comes from</Text>
              {open.sources.map((s) => (
                <Stack key={s.id} gap={2}>
                  <Text fz="sm" fw={600}>
                    {s.url ? <a href={s.url} rel="noopener noreferrer">{s.title}</a> : s.title}
                    {s.year ? ` (${s.year})` : ""}
                  </Text>
                  {s.authorOrOrg && <Text fz="xs" c="dimmed">{s.authorOrOrg}</Text>}
                  {s.note && <Text fz="sm">{s.note}</Text>}
                </Stack>
              ))}
              <Text fz="xs" c="dimmed">
                This says what the diet itself prescribes. It is not a claim that the food is good or bad for you.
              </Text>
            </Stack>
          </Stack>
        )}
      </Drawer>
    </Stack>
  );
}