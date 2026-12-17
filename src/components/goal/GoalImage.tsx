import Image from "next/image";
import { Box } from "@mantine/core";
import { IconPhoto } from "@tabler/icons-react";
import { getEntityImages } from "@/lib/entity-images";

interface Props {
  slug: string;
  name: string;
  alt?: string;
  sizes: string;
  priority?: boolean;
}

/** Fills its parent. Shows a labelled placeholder until public/goals/<slug>/main.* exists. */
export default function GoalImage({ slug, name, alt, sizes, priority }: Props) {
  const url = getEntityImages("goals", slug).main;

  if (url) {
    return (
      <Box pos="relative" w="100%" h="100%" style={{ overflow: "hidden", borderRadius: "inherit" }}>
        <Image src={url} alt={alt ?? name} fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />
      </Box>
    );
  }

  return (
    <Box
      w="100%"
      h="100%"
      bg="var(--mantine-color-default-hover)"
      role="img"
      aria-label={`${name} (no image yet)`}
      style={{
        borderRadius: "inherit",
        border: "1px dashed var(--mantine-color-default-border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <IconPhoto size={32} stroke={1.5} color="var(--mantine-color-dimmed)" />
    </Box>
  );
}