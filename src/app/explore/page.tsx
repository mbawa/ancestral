import type { Metadata } from "next";
import Link from "next/link";
import { Container, Paper, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { LIBRARY_LINKS, TOOL_LINKS } from "@/components/nav/nav-config";
import { getAllActivities } from "@/lib/activities";
import { getAllDiets } from "@/lib/diets";
import { getAllFoods } from "@/lib/foods";
import { getAllItems } from "@/lib/items";

export const metadata: Metadata = {
  title: "Explore | Ancestral",
  description: "Everything in the Ancestral library: foods, diets, items, activities and tools.",
};

export default async function ExplorePage() {
  const [foods, items, activities, diets] = await Promise.all([
    getAllFoods(),
    getAllItems(),
    getAllActivities(),
    getAllDiets(),
  ]);
  const counts: Record<string, number> = {
    "/foods": foods.length,
    "/diets": diets.length,
    "/items": items.length,
    "/activities": activities.length,
  };

  return (
    <Container size="md" py="md">
      <Stack gap="xl">
        <div>
          <Title order={1} fz={{ base: 26, sm: 32 }}>Explore</Title>
          <Text c="dimmed" fz="sm" mt={4}>Everything in the library, in one place.</Text>
        </div>

        <Stack gap="sm">
          <Title order={2} fz="xl">Library</Title>
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            {LIBRARY_LINKS.map((l) => (
              <Link key={l.href} href={l.href} style={{ textDecoration: "none", color: "inherit" }}>
                <Paper withBorder radius="md" p="md" h="100%">
                  <Text fz="lg" fw={700}>{l.label}</Text>
                  <Text fz="sm" c="dimmed" mt={2}>{l.description}</Text>
                  {counts[l.href] !== undefined && (
                    <Text fz="xs" c="dimmed" mt={8}>{counts[l.href]} entries</Text>
                  )}
                </Paper>
              </Link>
            ))}
          </SimpleGrid>
        </Stack>

        <Stack gap="sm">
          <Title order={2} fz="xl">Tools</Title>
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
            {TOOL_LINKS.map((l) => (
              <Link key={l.href} href={l.href} style={{ textDecoration: "none", color: "inherit" }}>
                <Paper withBorder radius="md" p="md" h="100%">
                  <Text fz="lg" fw={700}>{l.label}</Text>
                  <Text fz="sm" c="dimmed" mt={2}>{l.description}</Text>
                </Paper>
              </Link>
            ))}
          </SimpleGrid>
        </Stack>
      </Stack>
    </Container>
  );
}