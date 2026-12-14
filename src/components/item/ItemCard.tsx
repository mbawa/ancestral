import Link from "next/link";
import { Box, Paper, Text } from "@mantine/core";
import type { Item } from "@/data/item-types";
import ItemImage from "./ItemImage";

/** Square image, name and one-line tagline. Links to the item page. */
export default function ItemCard({ item }: { item: Item }) {
  return (
    <Link href={`/items/${item.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
      <Paper withBorder radius="md" p="xs" h="100%">
        <Box style={{ aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-sm)" }}>
          <ItemImage slug={item.slug} name={item.name} sizes="(min-width: 48em) 200px, 45vw" />
        </Box>
        <Text fz="sm" fw={600} mt={8} lh={1.25} lineClamp={2}>
          {item.name}
        </Text>
        {item.tagline && (
          <Text fz="xs" c="dimmed" mt={2} lh={1.3} lineClamp={3}>
            {item.tagline}
          </Text>
        )}
      </Paper>
    </Link>
  );
}