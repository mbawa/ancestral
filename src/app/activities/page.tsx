import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import ActivityCard from "@/components/activity/ActivityCard";
import { getActivityGroups, getAllActivities, getBrowseGroups } from "@/lib/activities";

export const metadata: Metadata = {
  title: "Activities | Ancestral",
  description: "Outdoor, movement, sleep and daily habits, described plainly, with how to start and what to watch out for.",
};

export default async function ActivitiesPage() {
  const [browse, groups, activities] = await Promise.all([getBrowseGroups(), getActivityGroups(), getAllActivities()]);
  const tags = groups.filter((g) => g.kind === "tag");

  return (
    <Container size="sm" py="md">
      <Stack gap="lg">
        <div>
          <Title order={1} fz={{ base: 26, sm: 32 }}>Activities</Title>
          <Text c="dimmed" fz="sm" mt={4}>
            Practices and habits, from hiking to sleep routines, with how to start and what to watch out for.
          </Text>
        </div>

        {tags.length > 0 && (
          <Group gap="xs">
            {tags.map((t) => (
              <Link key={t.id} href={`/activities/category/${t.slug}`} style={{ textDecoration: "none" }}>
                <Badge variant="light" size="lg" style={{ cursor: "pointer" }}>{t.name}</Badge>
              </Link>
            ))}
          </Group>
        )}

        {browse.map((g) => {
          const inGroup = activities.filter((a) => a.primaryGroupId === g.id);
          if (inGroup.length === 0) return null;
          return (
            <Stack key={g.id} gap="sm">
              <Title order={2} fz="xl">
                <Link href={`/activities/category/${g.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                  {g.name}
                </Link>
              </Title>
              {g.description && <Text fz="sm" c="dimmed">{g.description}</Text>}
              <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
                {inGroup.map((a) => (
                  <ActivityCard key={a.id} activity={a} />
                ))}
              </SimpleGrid>
            </Stack>
          );
        })}
      </Stack>
    </Container>
  );
}