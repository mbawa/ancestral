import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Skeleton, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import ActivityCard from "@/components/activity/ActivityCard";
import AppLink from "@/components/shared/AppLink";
import PageBreadcrumbs from "@/components/shared/PageBreadcrumbs";
import {
  getActivitiesInGroup, getActivityGroups, getChildGroups, getGroupAncestors, getGroupBySlug,
} from "@/lib/activities";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const groups = await getActivityGroups();
  return groups.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const group = await getGroupBySlug(slug);
  if (!group) return { title: "Category not found | Ancestral" };
  return {
    title: `${group.name} | Activities | Ancestral`,
    description: group.description ?? `Activities in the ${group.name} group.`,
  };
}

// `params` is read inside <Suspense> (Cache Components + Partial Prefetching).
export default function ActivityCategoryPage({ params }: { params: Params }) {
  return (
    <Container size="sm" py="md">
      <Suspense fallback={<Skeleton h={200} radius="md" />}>
        <ActivityCategoryContent params={params} />
      </Suspense>
    </Container>
  );
}

async function ActivityCategoryContent({ params }: { params: Params }) {
  const { slug } = await params;
  const group = await getGroupBySlug(slug);
  if (!group) notFound();

  const [ancestors, children, activities] = await Promise.all([
    getGroupAncestors(group),
    getChildGroups(group),
    getActivitiesInGroup(group),
  ]);

  return (
    <Stack gap="md">
      <PageBreadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Activities", href: "/activities" },
          ...ancestors.map((a) => ({ label: a.name, href: `/activities/category/${a.slug}` })),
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
            <AppLink key={c.id} href={`/activities/category/${c.slug}`}>{c.name}</AppLink>
          ))}
        </Stack>
      )}

      {activities.length === 0 ? (
        <Text fz="sm" c="dimmed">No activities in this group yet.</Text>
      ) : (
        <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
          {activities.map((a) => (
            <ActivityCard key={a.id} activity={a} />
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}