import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Box, Container, Skeleton, Stack, Text, Title } from "@mantine/core";
import FoodBreadcrumbs from "@/components/food/FoodBreadcrumbs";
import FoodGallery from "@/components/food/FoodGallery";
import FoodHero from "@/components/food/FoodHero";
import FoodOverview from "@/components/food/FoodOverview";
import FoodQuickLinks from "@/components/food/FoodQuickLinks";
import FoodSources from "@/components/food/FoodSources";
import NutrientSection from "@/components/food/NutrientSection";
import RelatedFoodScroller from "@/components/food/RelatedFoodScroller";
import {
  getAllFoods, getCategory, getFoodBySlug, getMoreFromCategory, getNutrientDefs, getRelatedFoods,
} from "@/lib/foods";
import { resolveHighlights, resolveSections } from "@/lib/nutrition";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const foods = await getAllFoods();
  return foods.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const food = await getFoodBySlug(slug);
  if (!food) return { title: "Food not found | Ancestral" };
  return {
    title: `${food.name} nutrition | Ancestral`,
    description: food.tagline ?? food.overview,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function FoodPage({ params }: { params: Params }) {
  return (
    <Container size="sm" py="md">
      <Suspense fallback={<FoodPageFallback />}>
        <FoodPageContent params={params} />
      </Suspense>
    </Container>
  );
}

function FoodPageFallback() {
  return (
    <Stack gap="md">
      <Skeleton h={18} w="60%" />
      <Skeleton h={34} w="70%" />
      <Skeleton h={170} radius="md" />
      <Skeleton h={64} radius="md" />
    </Stack>
  );
}

async function FoodPageContent({ params }: { params: Params }) {
  const { slug } = await params;
  const food = await getFoodBySlug(slug);
  if (!food) notFound();

  const [category, related, more, allFoods, defs] = await Promise.all([
    getCategory(food.categoryId),
    getRelatedFoods(food),
    getMoreFromCategory(food),
    getAllFoods(),
    getNutrientDefs(),
  ]);
  const sections = resolveSections(food, defs);
  const highlights = resolveHighlights(food, defs);
  const compareOptions = allFoods
    .filter((f) => f.id !== food.id)
    .map((f) => ({ value: f.slug, label: f.name }));

  return (
    <Stack gap="md">
      <FoodBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Foods", href: "/foods" },
          { label: category?.name ?? "Category" },
          { label: food.name },
        ]}
      />

      <Box>
        <Title order={1} fz={{ base: 26, sm: 32 }} lh={1.2}>{food.name}</Title>
        {food.tagline && <Text c="dimmed" fz="sm" mt={4}>{food.tagline}</Text>}
      </Box>

      <FoodHero food={food} highlights={highlights} />
      <FoodQuickLinks slug={food.slug} compareOptions={compareOptions} />
      <FoodOverview overview={food.overview} overviewMore={food.overviewMore} safetyNote={food.safetyNote} />

      <Box>
        <Title order={2} fz="lg">Nutrition facts</Title>
        <Text fz="xs" c="dimmed" mb="xs">
          Per 100 g. Percentages are of the US FDA Daily Value where one exists.
          {food.sources.dataStatus === "illustrative" && " Values are illustrative, not verified."}
        </Text>
        <Stack gap="sm">
          {sections.map((s) => (
            <NutrientSection key={s.id} section={s} />
          ))}
        </Stack>
      </Box>

      <FoodGallery food={food} />
      <RelatedFoodScroller id="related" title="Related foods" foods={related} />
      <RelatedFoodScroller title={`More from ${category?.name ?? "this category"}`} foods={more} />
      <FoodSources sources={food.sources} />
    </Stack>
  );
}