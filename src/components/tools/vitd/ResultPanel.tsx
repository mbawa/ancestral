"use client";

import { Anchor, Badge, Collapse, Group, List, Stack, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconAlertTriangle } from "@tabler/icons-react";
import type { ExposureResult } from "@/lib/vitd";

type Tone = "good" | "muted";

interface View {
  tone: Tone;
  line1: string;
  line2: string;
  badge: string;
}

const PLATEAU_NOTE =
  "More than a third of the body adds no extra vitamin D here (diminishing returns), only more burn risk.";

const fmt = (n: number) => n.toLocaleString("en-US");

// Always three lines (headline, sub-headline, pill). The block is anchored to the bottom of
// the scene, so a longer headline grows upward and the pill never moves.
function buildView(result: ExposureResult | null, startLabel: string): View {
  if (result === null) {
    return {
      tone: "muted",
      line1: "Set your location",
      line2: "We need it to find where the sun is",
      badge: "Tap the location icon below",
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
    return {
      tone: "muted",
      line1: "Sun angle too low",
      line2: `UVB is too weak for vitamin D (sun about ${elevation}° high)`,
      badge: "Better around midday",
    };
  }

  const target = fmt(result.targetIU);
  const limit =
    result.safeMinutes === null ? "over 4 h" : `${Math.max(1, Math.floor(result.safeMinutes))} min`;

  if (result.status === "ok" && result.minutesToTargetDisplay !== null) {
    return {
      tone: "good",
      line1: `${result.minutesToTargetDisplay} min`,
      line2: `from ${startLabel} · ~${target} IU vitamin D3`,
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

const PILL_BACKGROUND: Record<Tone, string> = {
  good: "rgb(217 119 6 / 0.92)",
  muted: "rgb(51 65 85 / 0.88)",
};

/** The result, laid over the bottom of the sun scene. Render it as a child of <SunScene>. */
export function ResultOverlay({
  result,
  startLabel,
}: {
  result: ExposureResult | null;
  startLabel: string;
}) {
  const view = buildView(result, startLabel);
  return (
    <div className="ss-content">
      <Text className="ss-text" fw={600} lh={1.05} fz="clamp(1.8rem, 9vw, 2.5rem)">
        {view.line1}
      </Text>
      <Text className="ss-text" fw={500} size="sm">
        {view.line2}
      </Text>
      <Badge
        className="ss-pill"
        size="lg"
        radius="xl"
        variant="filled"
        mt={4}
        style={{ background: PILL_BACKGROUND[view.tone] }}
      >
        {view.badge}
      </Badge>
    </div>
  );
}

/** One visible safety sentence; the long text, the plateau note and the assumptions live in "Details". */
export function ResultNotes({ result }: { result: ExposureResult | null }) {
  const [open, { toggle }] = useDisclosure(false);
  const plateau = result !== null && buildView(result, "").tone === "good" && result.areaCappedByPlateau;

  return (
    <Stack gap={6}>
      <Group gap={6} wrap="nowrap" align="flex-start">
        <IconAlertTriangle
          size={16}
          style={{ flexShrink: 0, marginTop: 2, color: "var(--mantine-color-yellow-7)" }}
        />
        <Text size="xs" c="dimmed">
          Estimate, not medical advice. Sun cannot overdose you, but burns can: stop at your target
          time.{" "}
          <Anchor component="button" type="button" size="xs" onClick={toggle}>
            {open ? "Hide details" : "Details"}
          </Anchor>
        </Text>
      </Group>

      <Collapse expanded={open}>
        <Stack gap="xs">
          <Text size="xs">
            The burn limit protects your skin, not your vitamin D level: sun cannot overdose you,
            because extra UV converts vitamin D into inactive forms. Redness shows up hours later
            (it peaks at 24–48 hours), so you cannot judge it while you are outside.
          </Text>
          {plateau && <Text size="xs">{PLATEAU_NOTE}</Text>}
          {result && result.assumptions.length > 0 && (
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
          {result && result.warnings.length > 0 && (
            <List size="xs" spacing="xs">
              {result.warnings.map((w) => (
                <List.Item key={w}>{w}</List.Item>
              ))}
            </List>
          )}
        </Stack>
      </Collapse>
    </Stack>
  );
}