import Image from "next/image";
import { Box } from "@mantine/core";
import { IconPhoto } from "@tabler/icons-react";
import { CATEGORY_ICONS } from "./icons";

interface Props {
  name: string;
  imageUrl?: string;
  categorySlug?: string;
  sizes: string;
}

/**
 * Image or category placeholder from plain props (no data fetching), so it can
 * be used inside client components. Fills its parent.
 */
export default function FoodThumb({ name, imageUrl, categorySlug, sizes }: Props) {
  if (imageUrl) {
    return (
      <Box pos="relative" w="100%" h="100%" style={{ overflow: "hidden", borderRadius: "inherit" }}>
        <Image src={imageUrl} alt={name} fill sizes={sizes} style={{ objectFit: "cover" }} />
      </Box>
    );
  }
  const CatIcon = (categorySlug && CATEGORY_ICONS[categorySlug]) || IconPhoto;
  return (
    <Box
      w="100%"
      h="100%"
      bg="var(--mantine-color-default-hover)"
      role="img"
      aria-label={`${name} (no photo yet)`}
      style={{
        borderRadius: "inherit",
        border: "1px dashed var(--mantine-color-default-border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CatIcon size={28} stroke={1.5} color="var(--mantine-color-dimmed)" />
    </Box>
  );
}