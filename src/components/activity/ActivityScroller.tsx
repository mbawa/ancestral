import Link from "next/link";
import { Box, Paper, Text, Title } from "@mantine/core";
import type { Activity } from "@/data/activity-types";
import ActivityImage from "./ActivityImage";

interface Props {
  id?: string;
  title: string;
  activities: Activity[];
}

/** Horizontally scrollable image row; each entry links to the activity page. */
export default function ActivityScroller({ id, title, activities }: Props) {
  if (activities.length === 0) return null;
  return (
    <Paper withBorder radius="md" p="md" id={id}>
      <Title order={2} fz="lg" mb="sm">{title}</Title>
      <Box style={{ display: "flex", gap: 12, overflowX: "auto", scrollSnapType: "x proximity", paddingBottom: 8 }}>
        {activities.map((a) => (
          <Link
            key={a.id}
            href={`/activities/${a.slug}`}
            style={{ flex: "0 0 112px", scrollSnapAlign: "start", textDecoration: "none", color: "inherit" }}
          >
            <Box w={112} h={112} style={{ borderRadius: "var(--mantine-radius-md)" }}>
              <ActivityImage slug={a.slug} name={a.name} sizes="112px" />
            </Box>
            <Text fz="sm" fw={500} mt={6} lh={1.25} lineClamp={2}>
              {a.name}
            </Text>
          </Link>
        ))}
      </Box>
    </Paper>
  );
}