"use client";

import { useState } from "react";
import { ActionIcon, Box, Modal, Paper, SimpleGrid, Stack, Text } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import AppLink from "@/components/shared/AppLink";
import FoodAutocomplete, { type FoodOption } from "@/components/food/FoodAutocomplete";
import FoodThumb from "@/components/food/FoodThumb";
import type { CompareFood, Side } from "./types";

interface HeaderProps {
  foodA: CompareFood;
  foodB: CompareFood;
  options: FoodOption[];
  onReplace: (side: Side, slug: string) => void;
}

/** Full header, in normal document flow: search boxes, names, images, "Specs" links. */
export default function ComparisonHeader({ foodA, foodB, options, onReplace }: HeaderProps) {
  const sides: [Side, CompareFood, CompareFood][] = [
    ["a", foodA, foodB],
    ["b", foodB, foodA],
  ];
  return (
    <Paper withBorder radius="md" p="sm">
      <SimpleGrid cols={2} spacing="md">
        {sides.map(([side, food, other]) => (
          <Stack key={side} align="center" gap="xs">
            <Box w="100%">
              <FoodAutocomplete
                options={options}
                value={food.slug}
                disabledSlugs={[other.slug]}
                placeholder="Change food…"
                onSelect={(slug) => onReplace(side, slug)}
              />
            </Box>
            <Text fw={700} ta="center" lh={1.25} fz={{ base: "sm", sm: "md" }} lineClamp={2} mih={{ base: 36, sm: 40 }}>
              {food.name}
            </Text>
            <Box w={{ base: 96, sm: 140 }} style={{ aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-md)" }}>
              <FoodThumb name={food.name} imageUrl={food.imageUrl} categorySlug={food.categorySlug} sizes="(min-width: 48em) 140px, 96px" />
            </Box>
            <AppLink href={`/foods/${food.slug}`}>Specs →</AppLink>
          </Stack>
        ))}
      </SimpleGrid>
    </Paper>
  );
}

interface CompactProps {
  foodA: CompareFood;
  foodB: CompareFood;
  options: FoodOption[];
  onReplace: (side: Side, slug: string) => void;
}

/**
 * Shrunk header, fixed to the top of the screen on mobile once the full header
 * scrolls out of view. Keeps both thumbnails and names; the search icon opens
 * the same food picker for that side.
 */
export function ComparisonCompactBar({ foodA, foodB, options, onReplace }: CompactProps) {
  const [editing, setEditing] = useState<Side | null>(null);
  const sides: [Side, CompareFood, CompareFood][] = [
    ["a", foodA, foodB],
    ["b", foodB, foodA],
  ];
  const editingEntry = sides.find(([s]) => s === editing);

  return (
    <>
      <Box
        hiddenFrom="sm"
        bg="var(--mantine-color-body)"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          borderBottom: "1px solid var(--mantine-color-default-border)",
          padding: "6px 12px",
        }}
      >
        <SimpleGrid cols={2} spacing="sm">
          {sides.map(([side, food]) => (
            <Box key={side} style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <Box w={36} h={36} style={{ flexShrink: 0, borderRadius: "var(--mantine-radius-sm)" }}>
                <FoodThumb name={food.name} imageUrl={food.imageUrl} categorySlug={food.categorySlug} sizes="36px" />
              </Box>
              <Text fz="xs" fw={600} lh={1.2} lineClamp={2} style={{ flex: 1, minWidth: 0 }}>
                {food.name}
              </Text>
              <ActionIcon variant="subtle" color="gray" size="md" aria-label={`Change ${food.name}`} onClick={() => setEditing(side)}>
                <IconSearch size={18} />
              </ActionIcon>
            </Box>
          ))}
        </SimpleGrid>
      </Box>

      <Modal opened={editing !== null} onClose={() => setEditing(null)} title="Change food" centered size="sm">
        {editingEntry && (
          <FoodAutocomplete
            options={options}
            value={editingEntry[1].slug}
            disabledSlugs={[editingEntry[2].slug]}
            label={`Replace ${editingEntry[1].name}`}
            size="md"
            onSelect={(slug) => {
              setEditing(null);
              onReplace(editingEntry[0], slug);
            }}
          />
        )}
      </Modal>
    </>
  );
}