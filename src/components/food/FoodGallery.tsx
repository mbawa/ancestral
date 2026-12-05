import { Box, Paper, SimpleGrid, Text, Title } from "@mantine/core";
import { getFoodImages } from "@/lib/food-images";
import type { Food } from "@/data/types";
import FoodImage from "./FoodImage";

/** Pictures section (target of the "Pictures" quick link). Reads local files. */
export default function FoodGallery({ food }: { food: Food }) {
  const { gallery } = getFoodImages(food.slug);
  return (
    <Paper withBorder radius="md" p="md" id="pictures">
      <Title order={2} fz="lg" mb="sm">Pictures</Title>
      {gallery.length === 0 ? (
        <>
          <Box w={140} h={140} mb="xs" style={{ borderRadius: "var(--mantine-radius-md)" }}>
            <FoodImage food={food} sizes="140px" showCaption />
          </Box>
          <Text fz="sm" c="dimmed">
            No pictures added yet. Add image files to <code>public/foods/{food.slug}/</code> (name the main one{" "}
            <code>main.jpg</code>).
          </Text>
        </>
      ) : (
        <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="sm">
          {gallery.map((src) => (
            <Box key={src} style={{ aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-md)" }}>
              <FoodImage food={food} src={src} sizes="(min-width: 48em) 220px, 45vw" />
            </Box>
          ))}
        </SimpleGrid>
      )}
    </Paper>
  );
}