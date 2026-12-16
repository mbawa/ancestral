import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Box, Container, Group, Paper, Skeleton, Stack, Text, Title } from "@mantine/core";
import ActivityImage from "@/components/activity/ActivityImage";
import ActivityScroller from "@/components/activity/ActivityScroller";
import ActivitySources from "@/components/activity/ActivitySources";
import FoodBreadcrumbs from "@/components/food/FoodBreadcrumbs";
import FoodOverview from "@/components/food/FoodOverview";
import {
  getActivityBySlug, getActivityGroups, getAllActivities, getGroup, getMoreFromGroup, getRelatedActivities,
} from "@/lib/activities";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const activities = await getAllActivities();
  return activities.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const activity = await getActivityBySlug(slug);
  if (!activity) return { title: "Activity not found | Ancestral" };
  return {
    title: `${activity.name} | Ancestral`,
    description: activity.tagline ?? activity.overview,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function ActivityPage({ params }: { params: Params }) {
  return (
    <Container size="sm" py="md">
      <Suspense fallback={<ActivityPageFallback />}>
        <ActivityPageContent params={params} />
      </Suspense>
    </Container>
  );
}

function ActivityPageFallback() {
  return (
    <Stack gap="md">
      <Skeleton h={18} w="60%" />
      <Skeleton h={34} w="70%" />
      <Skeleton h={170} radius="md" />
      <Skeleton h={64} radius="md" />
    </Stack>
  );
}

async function ActivityPageContent({ params }: { params: Params }) {
  const { slug } = await params;
  const activity = await getActivityBySlug(slug);
  if (!activity) notFound();

  const [primary, allGroups, alternatives, related, more] = await Promise.all([
    getGroup(activity.primaryGroupId),
    getActivityGroups(),
    getRelatedActivities(activity, ["alternative"]),
    getRelatedActivities(activity, ["similar", "variant"]),
    getMoreFromGroup(activity),
  ]);
  const groups = allGroups.filter((g) => activity.groupIds.includes(g.id));

  return (
    <Stack gap="md">
      <FoodBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Activities", href: "/activities" },
          ...(primary ? [{ label: primary.name, href: `/activities/category/${primary.slug}` }] : []),
          { label: activity.name },
        ]}
      />

      <Box>
        <Title order={1} fz={{ base: 26, sm: 32 }} lh={1.2}>{activity.name}</Title>
        {activity.tagline && <Text c="dimmed" fz="sm" mt={4}>{activity.tagline}</Text>}
      </Box>

      <Paper withBorder radius="md" p={{ base: "xs", sm: "md" }}>
        <Group wrap="nowrap" align="stretch" gap="md">
          <Box w={{ base: 128, sm: 240 }} style={{ flexShrink: 0, aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-md)" }}>
            <ActivityImage slug={activity.slug} name={activity.name} sizes="(min-width: 48em) 240px, 128px" priority />
          </Box>
          <Stack justify="center" gap="sm" style={{ flex: 1, minWidth: 0 }}>
            <div>
              <Text fz="xs" c="dimmed" tt="uppercase" fw={600} mb={4}>Groups</Text>
              <Group gap={6}>
                {groups.map((g) => (
                  <Link key={g.id} href={`/activities/category/${g.slug}`} style={{ textDecoration: "none" }}>
                    <Badge variant="light" style={{ cursor: "pointer" }}>{g.name}</Badge>
                  </Link>
                ))}
              </Group>
            </div>
          </Stack>
        </Group>
      </Paper>

      <FoodOverview overview={activity.overview} overviewMore={activity.overviewMore} safetyNote={activity.safetyNote} />

      {activity.howToStart && (
        <Paper withBorder radius="md" p="md">
          <Title order={2} fz="lg" mb={6}>How to start</Title>
          <Text fz="sm">{activity.howToStart}</Text>
        </Paper>
      )}

      <ActivityScroller id="alternatives" title="Instead, try" activities={alternatives} />
      <ActivityScroller title="Related activities" activities={related} />
      <ActivityScroller title={`More from ${primary?.name ?? "this group"}`} activities={more} />
      <ActivitySources sources={activity.sources} />
    </Stack>
  );
}