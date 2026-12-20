import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import FoodCard from "@/components/food/FoodCard";
import { getAllFoods } from "@/lib/foods";
import { getBrowseFoodGroups, getFoodGroups } from "@/lib/food-groups";

export const metadata: Metadata = {
  title: "Foods | Ancestral",
  description: "Whole foods grouped by family, with nutrient profiles you can compare.",
};

export default async function FoodsPage() {
  const [browse, groups, foods] = await Promise.all([getBrowseFoodGroups(), getFoodGroups(), getAllFoods()]);
  const tags = groups.filter((g) => g.kind === "tag");

  return (
    <Container size="sm" py="md">
      <Stack gap="lg">
        <div>
          <Title order={1} fz={{ base: 26, sm: 32 }}>Foods</Title>
          <Text c="dimmed" fz="sm" mt={4}>
            Whole foods grouped by family. Pick a family, or open a food to see its nutrients.
          </Text>
        </div>

        <Group gap="xs">
          {[...browse, ...tags].map((g) => (
            <Link key={g.id} href={`/foods/category/${g.slug}`} style={{ textDecoration: "none" }}>
              <Badge variant="light" size="lg" style={{ cursor: "pointer" }}>{g.name}</Badge>
            </Link>
          ))}
        </Group>

        {browse.map((g) => {
          const inGroup = foods.filter((f) => f.categoryId === g.id);
          if (inGroup.length === 0) return null;
          return (
            <Stack key={g.id} gap="sm">
              <Title order={2} fz="xl">
                <Link href={`/foods/category/${g.slug}`} style={{ color: "inherit", textDecoration: "none" }}>
                  {g.name}
                </Link>
              </Title>
              <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
                {inGroup.map((f) => (
                  <FoodCard key={f.id} food={f} />
                ))}
              </SimpleGrid>
            </Stack>
          );
        })}
      </Stack>
    </Container>
  );
}