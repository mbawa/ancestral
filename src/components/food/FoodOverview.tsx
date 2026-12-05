"use client";

import { useState } from "react";
import { Alert, Anchor, Collapse, Paper, Stack, Text, Title } from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";

interface Props {
  overview: string;
  overviewMore?: string;
  safetyNote?: string;
}

export default function FoodOverview({ overview, overviewMore, safetyNote }: Props) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="xs">
        <Title order={2} fz="lg">Overview</Title>
        <Text fz="sm">{overview}</Text>
        {overviewMore && (
          <>
            <Collapse expanded={expanded}>
              <Text fz="sm" id="overview-more">{overviewMore}</Text>
            </Collapse>
            <Anchor
              component="button"
              type="button"
              fz="sm"
              ta="left"
              aria-expanded={expanded}
              aria-controls="overview-more"
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? "Show less" : "Read more"}
            </Anchor>
          </>
        )}
        {safetyNote && (
          <Alert color="orange" variant="light" icon={<IconAlertTriangle size={18} />} title="Safety note" mt="xs">
            <Text fz="sm">{safetyNote}</Text>
          </Alert>
        )}
      </Stack>
    </Paper>
  );
}