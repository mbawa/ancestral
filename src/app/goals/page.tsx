import type { Metadata } from "next";
import { Container, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import GoalCard from "@/components/goal/GoalCard";
import { getAllGoals } from "@/lib/goals";

export const metadata: Metadata = {
  title: "Goals | Ancestral",
  description: "Pick a goal and see the foods, activities and items linked to it, what to do more or less of, and how strong the evidence is.",
};

export default async function GoalsPage() {
  const goals = await getAllGoals();

  return (
    <Container size="sm" py="md">
      <Stack gap="lg">
        <div>
          <Title order={1} fz={{ base: 26, sm: 32 }}>Goals</Title>
          <Text c="dimmed" fz="sm" mt={4}>
            Pick a goal to see what to do more or less of, with a plain note on how strong the evidence is.
          </Text>
        </div>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          {goals.map((g) => (
            <GoalCard key={g.id} goal={g} />
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}