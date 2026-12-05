"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Modal, Paper, Text, UnstyledButton } from "@mantine/core";
import { IconGitCompare, IconLink, IconPhoto } from "@tabler/icons-react";
import FoodAutocomplete, { type FoodOption } from "./FoodAutocomplete";

interface Props {
  slug: string;
  /** Foods the current one can be compared with (excludes itself). */
  compareOptions: FoodOption[];
}

const cell = {
  flex: 1,
  display: "flex",
  flexDirection: "column" as const,
  alignItems: "center",
  gap: 4,
  padding: "12px 4px",
  textDecoration: "none",
  color: "inherit",
};

/** Exactly three links: Pictures, Compare, Related. */
export default function FoodQuickLinks({ slug, compareOptions }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Paper withBorder radius="md">
        <Box style={{ display: "flex" }}>
          <UnstyledButton component="a" href="#pictures" style={cell}>
            <IconPhoto size={22} stroke={1.6} />
            <Text fz="sm" fw={500}>Pictures</Text>
          </UnstyledButton>
          <Box style={{ width: 1, background: "var(--mantine-color-default-border)" }} />
          <UnstyledButton onClick={() => setOpen(true)} style={cell} aria-haspopup="dialog">
            <IconGitCompare size={22} stroke={1.6} />
            <Text fz="sm" fw={500}>Compare</Text>
          </UnstyledButton>
          <Box style={{ width: 1, background: "var(--mantine-color-default-border)" }} />
          <UnstyledButton component="a" href="#related" style={cell}>
            <IconLink size={22} stroke={1.6} />
            <Text fz="sm" fw={500}>Related</Text>
          </UnstyledButton>
        </Box>
      </Paper>

      <Modal opened={open} onClose={() => setOpen(false)} title="Compare with…" centered size="sm">
        <FoodAutocomplete
          options={compareOptions}
          label="Choose a food"
          placeholder="Search foods…"
          size="md"
          onSelect={(other) => {
            setOpen(false);
            router.push(`/compare/${slug}-vs-${other}`);
          }}
        />
      </Modal>
    </>
  );
}