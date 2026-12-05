"use client";

import { useState } from "react";
import { Box, Collapse, Divider, Paper, Text, UnstyledButton } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import type { ResolvedSection } from "@/data/types";
import NutrientRow from "./NutrientRow";

interface Props {
  section: ResolvedSection;
  defaultOpened?: boolean;
}

/** Collapsible card: header + divided property/value rows. */
export default function NutrientSection({ section, defaultOpened = true }: Props) {
  const [opened, setOpened] = useState(defaultOpened);
  const panelId = `section-${section.id}`;
  return (
    <Paper withBorder radius="md">
      <UnstyledButton
        onClick={() => setOpened((o) => !o)}
        aria-expanded={opened}
        aria-controls={panelId}
        w="100%"
        px="md"
        py="sm"
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <Text fw={600}>{section.title}</Text>
        <IconChevronDown
          size={18}
          style={{ transition: "transform 150ms", transform: opened ? "rotate(180deg)" : "none" }}
        />
      </UnstyledButton>
      <Collapse expanded={opened} id={panelId}>
        <Box px="md" pb={4}>
          {section.rows.map((row) => (
            <Box key={row.def.id}>
              <Divider />
              <NutrientRow row={row} />
            </Box>
          ))}
        </Box>
      </Collapse>
    </Paper>
  );
}