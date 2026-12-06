"use client";

import { useState } from "react";
import { Box, Collapse, Divider, Paper, Table, Text, UnstyledButton } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import type { ComparisonSectionData } from "@/lib/compare";
import ComparisonRow, { ValueCell } from "./ComparisonRow";

interface Props {
  section: ComparisonSectionData;
  nameA: string;
  nameB: string;
}

/**
 * Collapsible card. Mobile (< 48em): stacked rows. Desktop: three-column table.
 * Both render the same `section.rows`.
 */
export default function ComparisonSection({ section, nameA, nameB }: Props) {
  const [opened, setOpened] = useState(true);
  const panelId = `compare-${section.id}`;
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
        <IconChevronDown size={18} style={{ transition: "transform 150ms", transform: opened ? "rotate(180deg)" : "none" }} />
      </UnstyledButton>
      <Collapse expanded={opened} id={panelId}>
        {/* Mobile */}
        <Box hiddenFrom="sm" px="md" pb={4}>
          {section.rows.map((row) => (
            <Box key={row.def.id}>
              <Divider />
              <ComparisonRow row={row} nameA={nameA} nameB={nameB} />
            </Box>
          ))}
        </Box>
        {/* Desktop */}
        <Box visibleFrom="sm" px="md" pb="sm">
          <Table verticalSpacing="sm" layout="fixed" withRowBorders>
            <Table.Thead>
              <Table.Tr>
                <Table.Th w="36%">Property</Table.Th>
                <Table.Th>{nameA}</Table.Th>
                <Table.Th>{nameB}</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {section.rows.map((row) => (
                <Table.Tr key={row.def.id}>
                  <Table.Td style={{ verticalAlign: "top" }}>
                    <Text fz="sm" fw={600}>{row.def.name}</Text>
                    {row.def.upperLimit && <Text fz="xs" c="dimmed" mt={2}>{row.def.upperLimit.note}</Text>}
                    {row.difference && <Text fz="xs" c="dimmed" mt={4}>{row.difference}</Text>}
                  </Table.Td>
                  <Table.Td style={{ verticalAlign: "top" }}>
                    <ValueCell item={row.a} percent={row.barA} foodName={nameA} />
                  </Table.Td>
                  <Table.Td style={{ verticalAlign: "top" }}>
                    <ValueCell item={row.b} percent={row.barB} foodName={nameB} />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Box>
      </Collapse>
    </Paper>
  );
}