import Image from "next/image";
import { Box, Stack, Text } from "@mantine/core";
import { getFoodImages } from "@/lib/food-images";
import { getCategory } from "@/lib/foods";
import { CATEGORY_ICONS } from "./icons";
import { IconPhoto } from "@tabler/icons-react";
import type { Food } from "@/data/types";

interface Props {
  food: Food;
  /** Explicit src (e.g. gallery items). Defaults to the food's main image. */
  src?: string;
  sizes: string;
  priority?: boolean;
  showCaption?: boolean;
}

/** Fills its parent. Shows a labelled placeholder when no local image exists. */
export default async function FoodImage({ food, src, sizes, priority, showCaption }: Props) {
  const url = src ?? getFoodImages(food.slug).main;

  if (url) {
    return (
      <Box pos="relative" w="100%" h="100%" style={{ overflow: "hidden", borderRadius: "inherit" }}>
        <Image src={url} alt={food.name} fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />
      </Box>
    );
  }

  const category = await getCategory(food.categoryId);
  const CatIcon = (category && CATEGORY_ICONS[category.slug]) || IconPhoto;
  return (
    <Stack
      align="center"
      justify="center"
      gap={4}
      w="100%"
      h="100%"
      bg="var(--mantine-color-default-hover)"
      role="img"
      aria-label={`${food.name} (no photo yet)`}
      style={{ borderRadius: "inherit", border: "1px dashed var(--mantine-color-default-border)" }}
    >
      <CatIcon size={32} stroke={1.5} color="var(--mantine-color-dimmed)" />
      {showCaption && (
        <Text fz="xs" c="dimmed" ta="center" px={4}>
          No photo yet
        </Text>
      )}
    </Stack>
  );
}