"use client";

import { Button, Group, Modal, NumberInput, Select, Stack, Switch, Text } from "@mantine/core";
import type { CloudCover } from "@/lib/vitd";

export interface FineTune {
  cloudCover?: CloudCover;
  age?: number;
  weightKg?: number;
  heightCm?: number;
  altitudeM?: number;
  /** undefined = not adapted. Only ever set to true. */
  sunAdapted?: boolean;
}

interface Props {
  opened: boolean;
  onClose: () => void;
  value: FineTune;
  onChange: (next: FineTune) => void;
}

const toNum = (v: string | number): number | undefined =>
  typeof v === "number" ? v : undefined;

const CLOUD_OPTIONS = [
  { value: "clear", label: "Clear sky" },
  { value: "partly", label: "Partly cloudy" },
  { value: "overcast", label: "Overcast" },
];

export default function MoreSettingsModal({ opened, onClose, value, onChange }: Props) {
  return (
    <Modal opened={opened} onClose={onClose} title="More settings" centered>
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          Optional. Anything left blank uses a default, and the estimate lists what each default
          assumes.
        </Text>

        <Select
          label="Cloud cover"
          placeholder="Clear sky (default)"
          data={CLOUD_OPTIONS}
          clearable
          value={value.cloudCover ?? null}
          onChange={(v) => onChange({ ...value, cloudCover: (v as CloudCover | null) ?? undefined })}
        />

        <NumberInput
          label="Age (years)"
          placeholder="Not adjusted"
          min={1}
          max={110}
          allowDecimal={false}
          value={value.age ?? ""}
          onChange={(v) => onChange({ ...value, age: toNum(v) })}
        />

        <Group grow align="flex-start">
          <NumberInput
            label="Weight (kg)"
            placeholder="Optional"
            min={20}
            max={300}
            value={value.weightKg ?? ""}
            onChange={(v) => onChange({ ...value, weightKg: toNum(v) })}
          />
          <NumberInput
            label="Height (cm)"
            placeholder="Optional"
            min={80}
            max={230}
            value={value.heightCm ?? ""}
            onChange={(v) => onChange({ ...value, heightCm: toNum(v) })}
          />
        </Group>

        <NumberInput
          label="Altitude (metres)"
          placeholder="Sea level (default)"
          min={0}
          max={5000}
          allowDecimal={false}
          allowNegative={false}
          value={value.altitudeM ?? ""}
          onChange={(v) => onChange({ ...value, altitudeM: toNum(v) })}
        />

        <Switch
          label="My skin is sun-adapted"
          description="Regularly in the sun for 2+ weeks (tanned). Raises the burn limit about 1.4× (studies report 1.4–2.3×). Vitamin D time is unchanged."
          checked={value.sunAdapted === true}
          onChange={(e) =>
            onChange({ ...value, sunAdapted: e.currentTarget.checked ? true : undefined })
          }
        />

        <Group justify="space-between">
          <Button variant="subtle" color="gray" onClick={() => onChange({})}>
            Reset
          </Button>
          <Button onClick={onClose}>Done</Button>
        </Group>
      </Stack>
    </Modal>
  );
}