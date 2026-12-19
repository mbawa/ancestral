import { Box, Container, Group, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import ActivityImage from "@/components/activity/ActivityImage";
import FoodImage from "@/components/food/FoodImage";
import GoalCard from "@/components/goal/GoalCard";
import HomeSection from "@/components/home/HomeSection";
import ThumbRow from "@/components/home/ThumbRow";
import ItemImage from "@/components/item/ItemImage";
import LinkButton from "@/components/shared/LinkButton";
import { getAllActivities } from "@/lib/activities";
import { getAllFoods } from "@/lib/foods";
import { getAllGoals } from "@/lib/goals";
import { getAllItems } from "@/lib/items";
import Link from "next/link";

const PER_ROW = 10;

/** Editorial "hero" entries first, then the rest, capped. */
function featured<T extends { role?: string }>(list: T[]): T[] {
  const heroes = list.filter((x) => x.role === "hero");
  const rest = list.filter((x) => x.role !== "hero");
  return [...heroes, ...rest].slice(0, PER_ROW);
}

export default async function Home() {
  const [goals, foods, items, activities] = await Promise.all([
    getAllGoals(),
    getAllFoods(),
    getAllItems(),
    getAllActivities(),
  ]);

  return (
    <Container size="md" py="md">
      <Stack gap="xl">
        <Stack gap="sm" py={{ base: "md", sm: "xl" }}>
          <Title order={1} fz={{ base: 30, sm: 44 }} lh={1.15}>
            Live as Mother Nature intended
          </Title>
          <Text fz={{ base: "md", sm: "lg" }} c="dimmed" maw={560}>
            Pick a goal and see what to do more or less of, with the evidence in plain words and the sources one tap away.
          </Text>
          <Group gap="sm" mt="xs">
            <LinkButton href="/goals" size="md">Explore goals</LinkButton>
            <LinkButton href="/explore" size="md" variant="light" color="gray">Browse the library</LinkButton>
          </Group>
        </Stack>

        {goals.length > 0 && (
          <HomeSection title="Goals" subtitle="Start with what you want to change" href="/goals">
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
              {goals.slice(0, 2).map((g) => (
                <GoalCard key={g.id} goal={g} />
              ))}
            </SimpleGrid>
          </HomeSection>
        )}

        {foods.length > 0 && (
          <HomeSection title="Foods" subtitle="Nutrient profiles for whole foods" href="/foods">
            <ThumbRow
              entries={featured(foods).map((f) => ({
                key: f.id,
                href: `/foods/${f.slug}`,
                name: f.name,
                image: <FoodImage food={f} sizes="112px" />,
              }))}
            />
          </HomeSection>
        )}

        {items.length > 0 && (
          <HomeSection title="Items" subtitle="What you cook, wear and use" href="/items">
            <ThumbRow
              entries={featured(items).map((i) => ({
                key: i.id,
                href: `/items/${i.slug}`,
                name: i.name,
                image: <ItemImage slug={i.slug} name={i.name} sizes="112px" />,
              }))}
            />
          </HomeSection>
        )}

        {activities.length > 0 && (
          <HomeSection title="Activities" subtitle="Habits and practices, with how to start" href="/activities">
            <ThumbRow
              entries={featured(activities).map((a) => ({
                key: a.id,
                href: `/activities/${a.slug}`,
                name: a.name,
                image: <ActivityImage slug={a.slug} name={a.name} sizes="112px" />,
              }))}
            />
          </HomeSection>
        )}

        <HomeSection title="Tools" subtitle="Quick, interactive calculators" href="/explore" linkLabel="All tools">
          <Link href="/tools/vitamin-d-sun-calculator" style={{ textDecoration: "none", color: "inherit" }}>
            <Paper withBorder radius="md" p="md">
              <Group wrap="nowrap" align="flex-start">
                <Box style={{ flex: 1, minWidth: 0 }}>
                  <Text fw={700}>Vitamin D sun calculator</Text>
                  <Text fz="sm" c="dimmed">
                    Minutes of sun for your location, time of day and skin type, with a modelled burn limit.
                  </Text>
                </Box>
              </Group>
            </Paper>
          </Link>
        </HomeSection>
      </Stack>
    </Container>
  );
}