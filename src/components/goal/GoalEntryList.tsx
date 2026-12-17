"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ActionIcon, Badge, Box, Button, Drawer, Group, Paper, Stack, Switch, Text, Title,
} from "@mantine/core";
import { IconCategory, IconCheck, IconInfoCircle, IconPhoto, IconX } from "@tabler/icons-react";
import { EVIDENCE_LABEL, type EvidenceLevel, type GoalEntryView, type SourceStance } from "@/data/goal-types";

export type EntryWithImage = GoalEntryView & { imageUrl?: string };

const EVIDENCE_COLOR: Record<EvidenceLevel, string> = {
  strong: "green",
  moderate: "teal",
  limited: "yellow",
  traditional: "grape",
  debated: "orange",
};

const STANCE_LABEL: Record<SourceStance, string> = {
  supports: "Supports",
  contradicts: "Contradicts",
  context: "Context",
};

function Thumb({ entry, size }: { entry: EntryWithImage; size: number }) {
  const isGroup = entry.targetKind.endsWith("-group");
  return (
    <Box
      pos="relative"
      w={size}
      h={size}
      style={{ flexShrink: 0, borderRadius: "var(--mantine-radius-md)", overflow: "hidden" }}
      bg="var(--mantine-color-default-hover)"
    >
      {entry.imageUrl ? (
        <Image src={entry.imageUrl} alt={entry.targetName} fill sizes={`${size}px`} style={{ objectFit: "cover" }} />
      ) : (
        <Box w="100%" h="100%" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          {isGroup ? (
            <IconCategory size={24} stroke={1.5} color="var(--mantine-color-dimmed)" />
          ) : (
            <IconPhoto size={24} stroke={1.5} color="var(--mantine-color-dimmed)" />
          )}
        </Box>
      )}
    </Box>
  );
}

function ActionPill({ entry }: { entry: EntryWithImage }) {
  return (
    <Badge
      color={entry.helps ? "green" : "red"}
      variant="filled"
      leftSection={entry.helps ? <IconCheck size={12} stroke={3} /> : <IconX size={12} stroke={3} />}
    >
      {entry.actionWord}
    </Badge>
  );
}

function EntryRow({ entry, onOpen }: { entry: EntryWithImage; onOpen: () => void }) {
  return (
    <Paper withBorder radius="md" p="sm">
      <Group wrap="nowrap" align="flex-start" gap="sm">
        <Thumb entry={entry} size={64} />
        <Stack gap={4} style={{ flex: 1, minWidth: 0 }}>
          <Group gap={6} wrap="wrap">
            <ActionPill entry={entry} />
            <Text fz="md" fw={700} lh={1.2}>{entry.title}</Text>
          </Group>
          {entry.tag && <Text fz="sm">{entry.tag}</Text>}
          <Group gap={6} wrap="wrap">
            <Badge variant="light" color={EVIDENCE_COLOR[entry.evidenceLevel]} size="sm">
              {EVIDENCE_LABEL[entry.evidenceLevel]}
            </Badge>
            {entry.frequency && <Text fz="xs" c="dimmed">{entry.frequency}</Text>}
          </Group>
        </Stack>
        <ActionIcon variant="subtle" size="lg" onClick={onOpen} aria-label={`Why: ${entry.title}. Details and sources`}>
          <IconInfoCircle size={22} />
        </ActionIcon>
      </Group>
    </Paper>
  );
}

function Section({
  title, entries, emptyText, onOpen,
}: { title: string; entries: EntryWithImage[]; emptyText: string; onOpen: (id: number) => void }) {
  return (
    <Stack gap="sm">
      <Title order={2} fz="xl">{title} <Text span c="dimmed" fz="md" fw={400}>({entries.length})</Text></Title>
      {entries.length === 0 ? (
        <Text fz="sm" c="dimmed">{emptyText}</Text>
      ) : (
        entries.map((e) => <EntryRow key={e.id} entry={e} onOpen={() => onOpen(e.id)} />)
      )}
    </Stack>
  );
}

export default function GoalEntryList({ entries }: { entries: EntryWithImage[] }) {
  const [strongOnly, setStrongOnly] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);

  const shown = strongOnly ? entries.filter((e) => e.evidenceLevel === "strong") : entries;
  const open = entries.find((e) => e.id === openId) ?? null;

  return (
    <Stack gap="lg">
      <Switch
        checked={strongOnly}
        onChange={(ev) => setStrongOnly(ev.currentTarget.checked)}
        label="Strong evidence only"
        size="md"
      />

      <Section
        title="Do more"
        entries={shown.filter((e) => e.helps)}
        emptyText="Nothing here at this evidence level."
        onOpen={setOpenId}
      />
      <Section
        title="Do less"
        entries={shown.filter((e) => !e.helps)}
        emptyText="Nothing here at this evidence level."
        onOpen={setOpenId}
      />

      <Drawer
        opened={open !== null}
        onClose={() => setOpenId(null)}
        position="bottom"
        size="85%"
        title={open ? open.title : ""}
        padding="md"
      >
        {open && (
          <Stack gap="md">
            <Group gap="sm" wrap="nowrap" align="flex-start">
              <Thumb entry={open} size={72} />
              <Stack gap={6}>
                <Group gap={6}>
                  <ActionPill entry={open} />
                  <Badge variant="light" color={EVIDENCE_COLOR[open.evidenceLevel]}>
                    {EVIDENCE_LABEL[open.evidenceLevel]}
                  </Badge>
                </Group>
                {open.href && (
                  <Button component={Link} href={open.href} variant="light" size="xs" w="fit-content">
                    Open {open.targetName}
                  </Button>
                )}
              </Stack>
            </Group>

            <Text fz="md">{open.summary}</Text>

            {open.frequency && (
              <div>
                <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>How often</Text>
                <Text fz="sm">{open.frequency}</Text>
                {open.frequencyNote && <Text fz="xs" c="dimmed">{open.frequencyNote}</Text>}
              </div>
            )}

            {open.caution && (
              <Paper withBorder radius="md" p="sm" bg="var(--mantine-color-yellow-light)">
                <Text fz="sm">{open.caution}</Text>
              </Paper>
            )}

            {open.members && open.members.length > 0 && (
              <div>
                <Text fz="xs" c="dimmed" tt="uppercase" fw={600} mb={4}>Includes</Text>
                <Group gap={6}>
                  {open.members.map((m) => (
                    <Link key={m.href} href={m.href} style={{ textDecoration: "none" }}>
                      <Badge variant="outline" style={{ cursor: "pointer" }}>{m.name}</Badge>
                    </Link>
                  ))}
                </Group>
              </div>
            )}

            <Stack gap="sm">
              <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>Sources</Text>
              {open.sources.map((s) => (
                <Stack key={s.id} gap={2}>
                  <Text fz="sm" fw={600}>
                    {s.url ? <a href={s.url} rel="noopener noreferrer">{s.title}</a> : s.title}
                    {s.year ? ` (${s.year})` : ""}
                  </Text>
                  {s.authorOrOrg && <Text fz="xs" c="dimmed">{s.authorOrOrg}</Text>}
                  <Group gap={6}>
                    <Badge size="xs" variant="light" color={s.stance === "contradicts" ? "red" : "gray"}>
                      {STANCE_LABEL[s.stance]}
                    </Badge>
                  </Group>
                  {s.note && <Text fz="sm">{s.note}</Text>}
                </Stack>
              ))}
            </Stack>
          </Stack>
        )}
      </Drawer>
    </Stack>
  );
}