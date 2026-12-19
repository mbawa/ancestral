import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Skeleton, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import AppLink from "@/components/shared/AppLink";
import PageBreadcrumbs from "@/components/shared/PageBreadcrumbs";
import ItemCard from "@/components/item/ItemCard";
import {
  getChildGroups, getGroupAncestors, getGroupBySlug, getItemGroups, getItemsInGroup,
} from "@/lib/items";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const groups = await getItemGroups();
  return groups.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const group = await getGroupBySlug(slug);
  if (!group) return { title: "Category not found | Ancestral" };
  return {
    title: `${group.name} | Items | Ancestral`,
    description: group.description ?? `Items in the ${group.name} group.`,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function ItemCategoryPage({ params }: { params: Params }) {
  return (
    <Container size="sm" py="md">
      <Suspense fallback={<Skeleton h={200} radius="md" />}>
        <ItemCategoryContent params={params} />
      </Suspense>
    </Container>
  );
}

async function ItemCategoryContent({ params }: { params: Params }) {
  const { slug } = await params;
  const group = await getGroupBySlug(slug);
  if (!group) notFound();

  const [ancestors, children, items] = await Promise.all([
    getGroupAncestors(group),
    getChildGroups(group),
    getItemsInGroup(group),
  ]);

  return (
    <Stack gap="md">
      <PageBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Items", href: "/items" },
          ...ancestors.map((a) => ({ label: a.name, href: `/items/category/${a.slug}` })),
          { label: group.name },
        ]}
      />
      <div>
        <Title order={1} fz={{ base: 26, sm: 32 }} lh={1.2}>{group.name}</Title>
        {group.description && <Text c="dimmed" fz="sm" mt={4}>{group.description}</Text>}
      </div>

      {children.length > 0 && (
        <Stack gap={6}>
          <Text fz="sm" fw={600}>In this group</Text>
          {children.map((c) => (
            <AppLink key={c.id} href={`/items/category/${c.slug}`}>{c.name}</AppLink>
          ))}
        </Stack>
      )}

      {items.length === 0 ? (
        <Text fz="sm" c="dimmed">No items in this group yet.</Text>
      ) : (
        <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
          {items.map((i) => (
            <ItemCard key={i.id} item={i} />
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}