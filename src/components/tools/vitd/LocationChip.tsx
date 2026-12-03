"use client";

import { ActionIcon, Button, Group, NumberInput, Paper, Popover, Stack, Text } from "@mantine/core";
import { IconCurrentLocation, IconMapPin, IconPencil } from "@tabler/icons-react";

export type LocStatus = "idle" | "locating" | "denied" | "unsupported" | "error";

const STATUS_TEXT: Partial<Record<LocStatus, string>> = {
  denied: "Location is blocked in your browser. Tap the pencil to enter coordinates.",
  error: "Could not get your location. Tap the pencil to enter coordinates.",
  unsupported: "This browser cannot share its location. Tap the pencil to enter coordinates.",
};

interface Props {
  coords: { lat: number; lon: number } | null;
  timeZone: string;
  status: LocStatus;
  onLocate: () => void;
  manualOpen: boolean;
  onManualOpenChange: (open: boolean) => void;
  latInput: number | string;
  lonInput: number | string;
  onLatChange: (v: number | string) => void;
  onLonChange: (v: number | string) => void;
}

/** Compact location control: coordinates, a locate button and a popover for manual entry
 *  (so the row never grows when the inputs open). */
export default function LocationChip({
  coords,
  timeZone,
  status,
  onLocate,
  manualOpen,
  onManualOpenChange,
  latInput,
  lonInput,
  onLatChange,
  onLonChange,
}: Props) {
  const message = STATUS_TEXT[status];

  return (
    <Paper withBorder radius="md" p="xs">
      <Stack gap={4}>
        <Group gap={6} wrap="nowrap" justify="space-between">
          <Group gap={4} wrap="nowrap" style={{ minWidth: 0 }}>
            <IconMapPin size={14} style={{ flexShrink: 0 }} />
            <Text size="xs" truncate>
              {coords ? `${coords.lat.toFixed(2)}°, ${coords.lon.toFixed(2)}°` : "Location not set"}
            </Text>
          </Group>

          <Group gap={2} wrap="nowrap">
            <Popover
              opened={manualOpen}
              onChange={onManualOpenChange}
              position="top-end"
              width={280}
              shadow="md"
              withArrow
            >
              <Popover.Target>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="sm"
                  aria-label="Enter coordinates manually"
                  onClick={() => onManualOpenChange(!manualOpen)}
                >
                  <IconPencil size={14} />
                </ActionIcon>
              </Popover.Target>
              <Popover.Dropdown>
                <Stack gap="xs">
                  <Group grow align="flex-start">
                    <NumberInput
                      label="Latitude"
                      placeholder="e.g. 9.08"
                      min={-90}
                      max={90}
                      decimalScale={4}
                      value={latInput}
                      onChange={onLatChange}
                    />
                    <NumberInput
                      label="Longitude"
                      placeholder="e.g. 7.40"
                      min={-180}
                      max={180}
                      decimalScale={4}
                      value={lonInput}
                      onChange={onLonChange}
                    />
                  </Group>
                  <Text size="xs" c="dimmed">
                    Times and dates are local to these coordinates
                    {coords ? ` (${timeZone})` : ""}.
                  </Text>
                  <Button size="compact-sm" onClick={() => onManualOpenChange(false)}>
                    Done
                  </Button>
                </Stack>
              </Popover.Dropdown>
            </Popover>

            <ActionIcon
              variant="light"
              size="sm"
              aria-label="Use my location"
              loading={status === "locating"}
              onClick={onLocate}
            >
              <IconCurrentLocation size={14} />
            </ActionIcon>
          </Group>
        </Group>

        {message && (
          <Text size="xs" c="red">
            {message}
          </Text>
        )}
      </Stack>
    </Paper>
  );
}