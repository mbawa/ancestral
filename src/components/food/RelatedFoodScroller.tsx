import Link from "next/link";
import { Box, Paper, Text, Title } from "@mantine/core";
import type { Food } from "@/data/types";
import FoodImage from "./FoodImage";

interface Props {
  id?: string;
  title: string;
  foods: Food[];
}

/** Horizontally scrollable image row; each item links to the food page. */
export default function RelatedFoodScroller({ id, title, foods }: Props) {
  if (foods.length === 0) return null;
  return (
    <Paper withBorder radius="md" p="md" id={id}>
      <Title order={2} fz="lg" mb="sm">{title}</Title>
      <Box
        style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          scrollSnapType: "x proximity",
          paddingBottom: 8,
        }}
      >
        {foods.map((f) => (
          <Link
            key={f.id}
            href={`/foods/${f.slug}`}
            style={{ flex: "0 0 112px", scrollSnapAlign: "start", textDecoration: "none", color: "inherit" }}
          >
            <Box w={112} h={112} style={{ borderRadius: "var(--mantine-radius-md)" }}>
              <FoodImage food={f} sizes="112px" />
            </Box>
            <Text fz="sm" fw={500} mt={6} lh={1.25} lineClamp={2}>
              {f.name}
            </Text>
          </Link>
        ))}
      </Box>
    </Paper>
  );
}