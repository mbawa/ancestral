import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Skeleton, Stack, Title } from "@mantine/core";
import ComparisonView from "@/components/compare/ComparisonView";
import PopularRivals from "@/components/compare/PopularRivals";
import FoodBreadcrumbs from "@/components/food/FoodBreadcrumbs";
import { getFoodImages } from "@/lib/food-images";
import { buildComparison, pairHref, parsePair } from "@/lib/compare";
import {
  getAllCategories, getAllFoods, getFoodBySlug, getFoodsByIds, getNutrientDefs, getPopularRivals,
} from "@/lib/foods";
import type { Food } from "@/data/types";

type Params = Promise<{ pair: string }>;

export async function generateStaticParams() {
  const rivals = await getPopularRivals();
  const foods = await getFoodsByIds(rivals.flatMap((p) => [p.foodAId, p.foodBId]));
  const byId = new Map(foods.map((f) => [f.id, f]));
  return rivals.flatMap((p) => {
    const a = byId.get(p.foodAId);
    const b = byId.get(p.foodBId);
    return a && b ? [{ pair: pairPath(a, b) }] : [];
  });
}

function pairPath(a: Food, b: Food) {
  return pairHref(a.slug, b.slug).replace("/compare/", "");
}

async function loadPair(pair: string) {
  const slugs = parsePair(pair);
  if (!slugs) return null;
  const [a, b] = await Promise.all([getFoodBySlug(slugs[0]), getFoodBySlug(slugs[1])]);
  return a && b ? { a, b } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { pair } = await params;
  const foods = await loadPair(pair);
  if (!foods) return { title: "Comparison not found | Ancestral" };
  return {
    title: `${foods.a.name} vs ${foods.b.name} | Ancestral`,
    description: `Nutrient-by-nutrient comparison of ${foods.a.name} and ${foods.b.name}, per 100 g.`,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function ComparePage({ params }: { params: Params }) {
  return (
    <Container size="md" py="md">
      <Suspense fallback={<CompareFallback />}>
        <CompareContent params={params} />
      </Suspense>
    </Container>
  );
}

function CompareFallback() {
  return (
    <Stack gap="md">
      <Skeleton h={18} w="60%" />
      <Skeleton h={34} w="80%" />
      <Skeleton h={260} radius="md" />
      <Skeleton h={120} radius="md" />
    </Stack>
  );
}

async function CompareContent({ params }: { params: Params }) {
  const { pair } = await params;
  const foods = await loadPair(pair);
  if (!foods) notFound();
  const { a, b } = foods;

  const [allFoods, categories, rivals, defs] = await Promise.all([
    getAllFoods(),
    getAllCategories(),
    getPopularRivals(),
    getNutrientDefs(),
  ]);
  const rivalFoods = await getFoodsByIds(rivals.flatMap((p) => [p.foodAId, p.foodBId]));
  const categorySlug = (id: number) => categories.find((c) => c.id === id)?.slug;
  const toCompareFood = (f: Food) => ({
    slug: f.slug,
    name: f.name,
    imageUrl: getFoodImages(f.slug).main,
    categorySlug: categorySlug(f.categoryId),
  });

  const rivalById = new Map(rivalFoods.map((f) => [f.id, f]));
  const rivalLinks = rivals.flatMap((p) => {
    const ra = rivalById.get(p.foodAId);
    const rb = rivalById.get(p.foodBId);
    if (!ra || !rb) return [];
    const isCurrent =
      (ra.slug === a.slug && rb.slug === b.slug) || (ra.slug === b.slug && rb.slug === a.slug);
    return isCurrent ? [] : [{ href: pairHref(ra.slug, rb.slug), label: `${ra.name} vs ${rb.name}` }];
  });

  return (
    <Stack gap="md">
      <FoodBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Compare" },
          { label: `${a.name} vs ${b.name}` },
        ]}
      />
      <Title order={1} fz={{ base: 24, sm: 30 }} lh={1.25}>
        {a.name} vs {b.name}
      </Title>
      <ComparisonView
        foodA={toCompareFood(a)}
        foodB={toCompareFood(b)}
        options={allFoods.map((f) => ({ value: f.slug, label: f.name }))}
        sections={buildComparison(a, b, defs)}
        illustrative={a.sources.dataStatus === "illustrative" || b.sources.dataStatus === "illustrative"}
      />
      <PopularRivals links={rivals.length ? rivalLinks : []} />
    </Stack>
  );
}