import Link from "next/link";
import { Box, Paper, Text } from "@mantine/core";
import type { Goal } from "@/data/goal-types";
import GoalImage from "./GoalImage";

/** Wide image, name, one-line promise and how many habits it lists. */
export default function GoalCard({ goal }: { goal: Goal }) {
  const n = goal.entries.length;
  return (
    <Link href={`/goals/${goal.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
      <Paper withBorder radius="md" p="xs" h="100%">
        <Box style={{ aspectRatio: "16 / 9", borderRadius: "var(--mantine-radius-sm)" }}>
          <GoalImage slug={goal.slug} name={goal.name} alt={goal.heroImageAlt} sizes="(min-width: 48em) 300px, 90vw" />
        </Box>
        <Text fz="lg" fw={700} mt={8} lh={1.2}>
          {goal.name}
        </Text>
        {goal.tagline && (
          <Text fz="sm" c="dimmed" mt={2} lh={1.35} lineClamp={3}>
            {goal.tagline}
          </Text>
        )}
        <Text fz="xs" c="dimmed" mt={6}>
          {n} {n === 1 ? "habit" : "habits"}
        </Text>
      </Paper>
    </Link>
  );
}