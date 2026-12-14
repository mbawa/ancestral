import Link from "next/link";
import { Box, Paper, Text, Title } from "@mantine/core";
import type { Item } from "@/data/item-types";
import ItemImage from "./ItemImage";

interface Props {
  id?: string;
  title: string;
  items: Item[];
}

/** Horizontally scrollable image row; each entry links to the item page. */
export default function ItemScroller({ id, title, items }: Props) {
  if (items.length === 0) return null;
  return (
    <Paper withBorder radius="md" p="md" id={id}>
      <Title order={2} fz="lg" mb="sm">{title}</Title>
      <Box style={{ display: "flex", gap: 12, overflowX: "auto", scrollSnapType: "x proximity", paddingBottom: 8 }}>
        {items.map((i) => (
          <Link
            key={i.id}
            href={`/items/${i.slug}`}
            style={{ flex: "0 0 112px", scrollSnapAlign: "start", textDecoration: "none", color: "inherit" }}
          >
            <Box w={112} h={112} style={{ borderRadius: "var(--mantine-radius-md)" }}>
              <ItemImage slug={i.slug} name={i.name} sizes="112px" />
            </Box>
            <Text fz="sm" fw={500} mt={6} lh={1.25} lineClamp={2}>
              {i.name}
            </Text>
          </Link>
        ))}
      </Box>
    </Paper>
  );
}