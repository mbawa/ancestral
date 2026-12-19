import type { ReactNode } from "react";
import Link from "next/link";
import { Box, Text } from "@mantine/core";

export interface ThumbEntry {
  key: string | number;
  href: string;
  name: string;
  image: ReactNode;
}

/** Horizontally scrollable row of square thumbnails with names. Each links to its page. */
export default function ThumbRow({ entries }: { entries: ThumbEntry[] }) {
  return (
    <Box style={{ display: "flex", gap: 12, overflowX: "auto", scrollSnapType: "x proximity", paddingBottom: 8 }}>
      {entries.map((e) => (
        <Link
          key={e.key}
          href={e.href}
          style={{ flex: "0 0 112px", scrollSnapAlign: "start", textDecoration: "none", color: "inherit" }}
        >
          <Box w={112} h={112} style={{ borderRadius: "var(--mantine-radius-md)" }}>
            {e.image}
          </Box>
          <Text fz="sm" fw={500} mt={6} lh={1.25} lineClamp={2}>
            {e.name}
          </Text>
        </Link>
      ))}
    </Box>
  );
}