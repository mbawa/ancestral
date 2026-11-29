"use client";

import { Alert, Badge, Button, Collapse, List, Paper, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconAlertTriangle, IconInfoCircle } from "@tabler/icons-react";
import type { ExposureResult } from "@/lib/vitd";

type Tone = "good" | "muted";

interface View {
  tone: Tone;
  line1: string;
  line2: string;
  badge: string;
  /** Optional caption that replaces the default one under the panel. */
  caption?: string;
}

// Above this, a "rough" low-sun number is more misleading than useful.
const PRACTICAL_MAX_MIN = 60;

const DEFAULT_CAPTION = "Modelled estimate for the time you selected.";
const PLATEAU_CAPTION =
  "More than about 35% bare skin adds no extra vitamin D in this model. It only raises burn risk.";

const fmt = (n: number) => n.toLocaleString("en-US");

// Always three lines (headline, sub-headline, pill) so the layout never jumps.
function buildView(result: ExposureResult | null): View {
  if (result === null) {
    return {
      tone: "muted",
      line1: "Set your location",
      line2: "We need it to find where the sun is",
      badge: "Tap “Use my location” below",
    };
  }

  const elevation = Math.round(result.startSnapshot.solarElevationDeg);

  if (result.sunQuality === "none" || result.status === "no_uvb") {
    return {
      tone: "muted",
      line1: "No vitamin D now",
      line2: "The sun is too close to the horizon for any usable UVB",
      badge: "Try a midday time",
    };
  }

  if (result.sunQuality === "low") {
    const mins =
      result.status === "ok" && result.minutesToTargetDisplay !== null
        ? result.minutesToTargetDisplay
        : null;
    const caption =
      mins !== null && mins <= PRACTICAL_MAX_MIN
        ? `Rough model value: about ${mins} min. Unreliable at such a low sun angle.`
        : "Reaching your target would take over an hour, or not be possible, at this sun angle.";
    return {
      tone: "muted",
      line1: "Sun angle too low",
      line2: `UVB is too weak for vitamin D (sun about ${elevation}° high)`,
      badge: "Better around midday",
      caption,
    };
  }

  const target = fmt(result.targetIU);
  const limit =
    result.safeMinutes === null ? "over 4 h" : `${Math.max(1, Math.floor(result.safeMinutes))} min`;

  if (result.status === "ok" && result.minutesToTargetDisplay !== null) {
    return {
      tone: "good",
      line1: `${result.minutesToTargetDisplay} min`,
      line2: `for ~${target} IU vitamin D3`,
      badge: `Modelled burn limit: ${limit}`,
    };
  }

  if (result.status === "unsafe") {
    return {
      tone: "muted",
      line1: "Not safely reachable",
      line2: `${target} IU would take longer than your modelled burn limit`,
      badge: `Limit ${limit} · ~${fmt(Math.round(result.iuAtStop))} IU made`,
    };
  }

  return {
    tone: "muted",
    line1: "Not reachable in time",
    line2: `The sun gets too low before ${target} IU`,
    badge: "Try an earlier time",
  };
}

const BACKGROUNDS: Record<Tone, string> = {
  good: "linear-gradient(160deg, #d97706 0%, #92400e 100%)",
  muted: "linear-gradient(160deg, #475569 0%, #1e293b 100%)",
};

export default function ResultPanel({ result }: { result: ExposureResult | null }) {
  const [showDetails, { toggle }] = useDisclosure(false);
  const view = buildView(result);

  // One caption slot with a fixed two-line height, so nothing below it ever jumps.
  // Priority: view-specific note → plateau note → neutral default.
  const caption =
    view.caption ??
    (result && view.tone === "good" && result.areaCappedByPlateau
      ? PLATEAU_CAPTION
      : DEFAULT_CAPTION);

  return (
    <Stack gap="sm">
      <Paper radius="xl" p="xl" style={{ background: BACKGROUNDS[view.tone], color: "white" }}>
        <Stack gap={10} align="center" justify="center" ta="center" mih={170}>
          <Text fw={800} lh={1.1} fz="clamp(1.75rem, 9vw, 2.75rem)">
            {view.line1}
          </Text>
          <Text size="md" style={{ opacity: 0.95 }}>
            {view.line2}
          </Text>
          <Badge
            size="lg"
            radius="xl"
            variant="filled"
            style={{
              background: "rgba(255,255,255,0.22)",
              color: "white",
              textTransform: "none",
            }}
          >
            {view.badge}
          </Badge>
        </Stack>
      </Paper>

      <Text size="xs" c="dimmed" ta="center" mih="3.2em">
        {caption}
      </Text>

      <Alert
        variant="light"
        color="yellow"
        icon={<IconAlertTriangle size={18} />}
        title="Sun safety"
      >
        <Text size="xs">
          This is a modelled estimate, not medical advice. The burn limit is a ceiling, not a goal:
          stop at your target time. UV below the burn threshold can still damage skin.
        </Text>
      </Alert>

      {result && (
        <>
          <Button
            variant="subtle"
            size="compact-sm"
            leftSection={<IconInfoCircle size={16} />}
            onClick={toggle}
          >
            {showDetails ? "Hide what this assumes" : "What this estimate assumes"}
          </Button>
          <Collapse expanded={showDetails}>
            <Stack gap="xs">
              {result.assumptions.length > 0 && (
                <List size="xs" spacing="xs">
                  {result.assumptions.map((a) => (
                    <List.Item key={a.factor}>
                      <Text span fw={600} size="xs">
                        {a.factor}:
                      </Text>{" "}
                      {a.used}. {a.effect}
                    </List.Item>
                  ))}
                </List>
              )}
              {result.warnings.length > 0 && (
                <List size="xs" spacing="xs">
                  {result.warnings.map((w) => (
                    <List.Item key={w}>{w}</List.Item>
                  ))}
                </List>
              )}
            </Stack>
          </Collapse>
        </>
      )}
    </Stack>
  );
}