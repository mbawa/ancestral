import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Box, Container, Paper, Skeleton, Stack, Text, Title } from "@mantine/core";
import FoodBreadcrumbs from "@/components/food/FoodBreadcrumbs";
import FoodOverview from "@/components/food/FoodOverview";
import GoalEntryList from "@/components/goal/GoalEntryList";
import GoalImage from "@/components/goal/GoalImage";
import GoalSources from "@/components/goal/GoalSources";
import { getAllGoals, getGoalBySlug } from "@/lib/goals";
import { getEntryImageUrl } from "@/lib/goal-images";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const goals = await getAllGoals();
  return goals.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const goal = await getGoalBySlug(slug);
  if (!goal) return { title: "Goal not found | Ancestral" };
  return {
    title: `${goal.name} | Ancestral`,
    description: goal.tagline ?? goal.overview,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function GoalPage({ params }: { params: Params }) {
  return (
    <Container size="sm" py="md">
      <Suspense fallback={<GoalPageFallback />}>
        <GoalPageContent params={params} />
      </Suspense>
    </Container>
  );
}

function GoalPageFallback() {
  return (
    <Stack gap="md">
      <Skeleton h={18} w="50%" />
      <Skeleton h={34} w="60%" />
      <Skeleton h={180} radius="md" />
      <Skeleton h={90} radius="md" />
    </Stack>
  );
}

async function GoalPageContent({ params }: { params: Params }) {
  const { slug } = await params;
  const goal = await getGoalBySlug(slug);
  if (!goal) notFound();

  const entries = goal.entries.map((e) => ({ ...e, imageUrl: getEntryImageUrl(e) }));

  return (
    <Stack gap="md">
      <FoodBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Goals", href: "/goals" },
          { label: goal.name },
        ]}
      />

      <Box>
        <Title order={1} fz={{ base: 26, sm: 32 }} lh={1.2}>{goal.name}</Title>
        {goal.tagline && <Text c="dimmed" fz="sm" mt={4}>{goal.tagline}</Text>}
      </Box>

      <Box style={{ aspectRatio: "16 / 9", borderRadius: "var(--mantine-radius-md)" }}>
        <GoalImage slug={goal.slug} name={goal.name} alt={goal.heroImageAlt} sizes="(min-width: 48em) 600px, 100vw" priority />
      </Box>

      <FoodOverview overview={goal.overview} overviewMore={goal.overviewMore} safetyNote={goal.caution} />

      <Paper withBorder radius="md" p="sm">
        <Text fz="xs" c="dimmed">
          How to read this: <b>Strong</b> means major guidance or randomized trials. <b>Moderate</b> means observational
          studies or consistent clinical advice. <b>Limited</b> means small studies. Tap the info icon on any habit for
          the plain explanation and its sources.
        </Text>
      </Paper>

      {entries.length === 0 ? (
        <Text fz="sm" c="dimmed">No habits are published for this goal yet.</Text>
      ) : (
        <GoalEntryList entries={entries} />
      )}

      <GoalSources goal={goal} />
    </Stack>
  );
}