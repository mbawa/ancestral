import Link from "next/link";
import { Box, Paper, Text } from "@mantine/core";
import type { Activity } from "@/data/activity-types";
import ActivityImage from "./ActivityImage";

/** Square image, name and one-line tagline. Links to the activity page. */
export default function ActivityCard({ activity }: { activity: Activity }) {
  return (
    <Link href={`/activities/${activity.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
      <Paper withBorder radius="md" p="xs" h="100%">
        <Box style={{ aspectRatio: "1 / 1", borderRadius: "var(--mantine-radius-sm)" }}>
          <ActivityImage slug={activity.slug} name={activity.name} sizes="(min-width: 48em) 200px, 45vw" />
        </Box>
        <Text fz="sm" fw={600} mt={8} lh={1.25} lineClamp={2}>
          {activity.name}
        </Text>
        {activity.tagline && (
          <Text fz="xs" c="dimmed" mt={2} lh={1.3} lineClamp={3}>
            {activity.tagline}
          </Text>
        )}
      </Paper>
    </Link>
  );
}