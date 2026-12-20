import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, SimpleGrid, Skeleton, Stack, Text, Title } from "@mantine/core";
import FoodCard from "@/components/food/FoodCard";
import AppLink from "@/components/shared/AppLink";
import PageBreadcrumbs from "@/components/shared/PageBreadcrumbs";
import { getAllFoods } from "@/lib/foods";
import {
  getFoodChildGroups, getFoodGroupAncestors, getFoodGroupBySlug, getFoodGroups, getFoodIdsInGroup,
} from "@/lib/food-groups";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const groups = await getFoodGroups();
  return groups.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const group = await getFoodGroupBySlug(slug);
  if (!group) return { title: "Category not found | Ancestral" };
  return {
    title: `${group.name} | Foods | Ancestral`,
    description: group.description ?? `Foods in the ${group.name} group.`,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function FoodCategoryPage({ params }: { params: Params }) {
  return (
    <Container size="sm" py="md">
      <Suspense fallback={<Skeleton h={200} radius="md" />}>
        <FoodCategoryContent params={params} />
      </Suspense>
    </Container>
  );
}

async function FoodCategoryContent({ params }: { params: Params }) {
  const { slug } = await params;
  const group = await getFoodGroupBySlug(slug);
  if (!group) notFound();

  const [ancestors, children, foodIds, allFoods] = await Promise.all([
    getFoodGroupAncestors(group),
    getFoodChildGroups(group),
    getFoodIdsInGroup(group),
    getAllFoods(),
  ]);
  const ids = new Set(foodIds);
  const foods = allFoods.filter((f) => ids.has(f.id));

  return (
    <Stack gap="md">
      <PageBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Foods", href: "/foods" },
          ...ancestors.map((a) => ({ label: a.name, href: `/foods/category/${a.slug}` })),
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
            <AppLink key={c.id} href={`/foods/category/${c.slug}`}>{c.name}</AppLink>
          ))}
        </Stack>
      )}

      {foods.length === 0 ? (
        <Text fz="sm" c="dimmed">No foods in this group yet.</Text>
      ) : (
        <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
          {foods.map((f) => (
            <FoodCard key={f.id} food={f} />
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}