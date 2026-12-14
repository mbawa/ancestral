import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Box, Container, Group, Paper, Skeleton, Stack, Text, Title } from "@mantine/core";
import FoodBreadcrumbs from "@/components/food/FoodBreadcrumbs";
import FoodOverview from "@/components/food/FoodOverview";
import ItemImage from "@/components/item/ItemImage";
import ItemScroller from "@/components/item/ItemScroller";
import ItemSources from "@/components/item/ItemSources";
import {
  getAllItems, getGroup, getItemBySlug, getItemGroups, getMoreFromGroup, getRelatedItems,
} from "@/lib/items";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const items = await getAllItems();
  return items.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItemBySlug(slug);
  if (!item) return { title: "Item not found | Ancestral" };
  return {
    title: `${item.name} | Ancestral`,
    description: item.tagline ?? item.overview,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function ItemPage({ params }: { params: Params }) {
  return (
    <Container size="sm" py="md">
      <Suspense fallback={<ItemPageFallback />}>
        <ItemPageContent params={params} />
      </Suspense>
    </Container>
  );
}

function ItemPageFallback() {
  return (
    <Stack gap="md">
      <Skeleton h={18} w="60%" />
      <Skeleton h={34} w="70%" />
      <Skeleton h={170} radius="md" />
      <Skeleton h={64} radius="md" />
    </Stack>
  );
}

async function ItemPageContent({ params }: { params: Params }) {
  const { slug } = await params;
  const item = await getItemBySlug(slug);
  if (!item) notFound();

  const [primary, allGroups, alternatives, related, more] = await Promise.all([
    getGroup(item.primaryGroupId),
    getItemGroups(),
    getRelatedItems(item, ["alternative"]),
    getRelatedItems(item, ["similar", "variant"]),
    getMoreFromGroup(item),
  ]);
  const groups = allGroups.filter((g) => item.groupIds.includes(g.id));

  return (
    <Stack gap="md">
      <FoodBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Items", href: "/items" },
          ...(primary ? [{ label: primary.name, href: `/items/category/${primary.slug}` }] : []),
          { label: item.name },
        ]}
      />

      <Box>
        <Title order={1} fz={{ base: 26, sm: 32 }} lh={1.2}>{item.name}</Title>
        {item.tagline && <Text c="dimmed" fz="sm" mt={4}>{item.tagline}</Text>}
      </Box>

      <Paper withBorder radius="md" p={{ base: "xs", sm: "md" }}>
        <Group wrap="nowrap" align="stretch" gap="md">
          <Box w={{ base: 128, sm: 240 }} style={{ flexShrink: 0, aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-md)" }}>
            <ItemImage slug={item.slug} name={item.name} sizes="(min-width: 48em) 240px, 128px" priority />
          </Box>
          <Stack justify="center" gap="sm" style={{ flex: 1, minWidth: 0 }}>
            {item.materialNote && (
              <div>
                <Text fz="xs" c="dimmed" tt="uppercase" fw={600}>Material</Text>
                <Text fz="sm">{item.materialNote}</Text>
              </div>
            )}
            <div>
              <Text fz="xs" c="dimmed" tt="uppercase" fw={600} mb={4}>Groups</Text>
              <Group gap={6}>
                {groups.map((g) => (
                  <Link key={g.id} href={`/items/category/${g.slug}`} style={{ textDecoration: "none" }}>
                    <Badge variant="light" style={{ cursor: "pointer" }}>{g.name}</Badge>
                  </Link>
                ))}
              </Group>
            </div>
          </Stack>
        </Group>
      </Paper>

      <FoodOverview overview={item.overview} overviewMore={item.overviewMore} safetyNote={item.safetyNote} />

      <ItemScroller id="alternatives" title="Alternatives" items={alternatives} />
      <ItemScroller title="Related items" items={related} />
      <ItemScroller title={`More from ${primary?.name ?? "this group"}`} items={more} />
      <ItemSources sources={item.sources} />
    </Stack>
  );
}