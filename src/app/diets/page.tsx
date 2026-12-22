import type { Metadata } from "next";
import { Container, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import DietCard from "@/components/diet/DietCard";
import { getAllDiets } from "@/lib/diets";

export const metadata: Metadata = {
  title: "Diets | Ancestral",
  description: "Eating patterns compared fairly: what each diet says to eat and avoid, what research shows, and what followers and traditions report.",
};

export default async function DietsPage() {
  const diets = await getAllDiets();

  return (
    <Container size="sm" py="md">
      <Stack gap="lg">
        <div>
          <Title order={1} fz={{ base: 26, sm: 32 }}>Diets</Title>
          <Text c="dimmed" fz="sm" mt={4}>
            What each diet says to eat and avoid, and two equal views on it: what research shows, and what followers and
            traditions report.
          </Text>
        </div>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          {diets.map((d) => (
            <DietCard key={d.id} diet={d} />
          ))}
        </SimpleGrid>
      </Stack>
    </Container>
  );
}