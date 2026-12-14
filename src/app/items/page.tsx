import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import ItemCard from "@/components/item/ItemCard";
import { getAllItems, getBrowseGroups, getItemGroups } from "@/lib/items";

export const metadata: Metadata = {
  title: "Items | Ancestral",
  description: "Cookware, clothing, storage, sun gear and other everyday items, with plain notes on materials and trade-offs.",
};

export default async function ItemsPage() {
  const [browse, groups, items] = await Promise.all([getBrowseGroups(), getItemGroups(), getAllItems()]);
  const tags = groups.filter((g) => g.kind === "tag");

  return (
    <Container size="sm" py="md">
      <Stack gap="lg">
        <div>
          <Title order={1} fz={{ base: 26, sm: 32 }}>Items</Title>
          <Text c="dimmed" fz="sm" mt={4}>
            Everyday objects and materials, what they are made of, and the trade-offs between them.
          </Text>
        </div>

        {tags.length > 0 && (
          <Group gap="xs">
            {tags.map((t) => (
              <Link key={t.id} href={`/items/category/${t.slug}`} style={{ textDecoration: "none" }}>
                <Badge variant="light" size="lg" style={{ cursor: "pointer" }}>{t.name}</Badge>
              </Link>
            ))}
          </Group>
        )}

        {browse.map((g) => {
          const inGroup = items.filter((i) => i.primaryGroupId === g.id);
          if (inGroup.length === 0) return null;
          return (
            <Stack key={g.id} gap="sm">
              <Title order={2} fz="xl">
                <Link href={`/items/category/${g.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                  {g.name}
                </Link>
              </Title>
              {g.description && <Text fz="sm" c="dimmed">{g.description}</Text>}
              <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
                {inGroup.map((i) => (
                  <ItemCard key={i.id} item={i} />
                ))}
              </SimpleGrid>
            </Stack>
          );
        })}
      </Stack>
    </Container>
  );
}