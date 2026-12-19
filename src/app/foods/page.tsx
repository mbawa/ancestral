import type { Metadata } from "next";
import { Container, Paper, Stack, Text, Title } from "@mantine/core";
import AppLink from "@/components/shared/AppLink";
import { getAllCategories, getAllFoods } from "@/lib/foods";

export const metadata: Metadata = {
  title: "Foods | Ancestral",
  description: "Browse foods on Ancestral.",
};

/** STUB: a plain list so breadcrumbs resolve. The real directory comes later. */
export default async function FoodsStubPage() {
  const [categories, foods] = await Promise.all([getAllCategories(), getAllFoods()]);
  return (
    <Container size="sm" py="md">
      <Stack gap="md">
        <Title order={1}>Foods</Title>
        <Text c="dimmed" fz="sm">The full food directory is coming soon. For now, here is every food in the prototype.</Text>
        {categories.map((c) => (
          <Paper key={c.id} withBorder radius="md" p="md">
            <Title order={2} fz="lg" mb="xs">{c.name}</Title>
            <Stack gap={6}>
              {foods.filter((f) => f.categoryId === c.id).map((f) => (
                <AppLink key={f.id} href={`/foods/${f.slug}`}>
                  {f.name}
                </AppLink>
              ))}
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}