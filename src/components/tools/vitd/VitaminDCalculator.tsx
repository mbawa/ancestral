"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Box,
  Button,
  Container,
  Group,
  NumberInput,
  Paper,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Slider,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconAdjustmentsHorizontal, IconCurrentLocation, IconMapPin } from "@tabler/icons-react";
import { calculateExposure, CLOTHING_PRESETS, getDayWindow } from "@/lib/vitd";
import type { FitzpatrickType } from "@/lib/vitd";
import MoreSettingsModal from "./MoreSettingsModal";
import type { FineTune } from "./MoreSettingsModal";
import ResultPanel from "./ResultPanel";
import {
  CLOTHING_OPTIONS,
  SKIN_TYPES,
  SLIDER_STEP,
  TARGETS,
  buildMarks,
  defaultMinutes,
  formatClock,
  sliderRange,
  snap,
  toHHMM,
} from "./ui-config";
import type { ClothingKey } from "./ui-config";

// ---- Client-only "now" without effects/hydration issues ----------------------------
// Server snapshot is null (skeleton). On the client we read the device date, time zone
// and current minute-of-day once. The value is a primitive string so getSnapshot is stable.
function subscribeNoop() {
  return () => {};
}
function getEnvSnapshot(): string | null {
  const d = new Date();
  const date = d.toLocaleDateString("en-CA"); // YYYY-MM-DD in the device time zone
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return `${date}|${tz}|${d.getHours() * 60 + d.getMinutes()}`;
}
function getServerEnvSnapshot(): string | null {
  return null;
}

type LocStatus = "idle" | "locating" | "denied" | "unsupported" | "error";

export default function VitaminDCalculator() {
  const env = useSyncExternalStore<string | null>(
    subscribeNoop,
    getEnvSnapshot,
    getServerEnvSnapshot,
  );

  // Inputs
  const [minutesOverride, setMinutesOverride] = useState<number | null>(null);
  const [skinType, setSkinType] = useState<FitzpatrickType>(3);
  const [clothing, setClothing] = useState<ClothingKey>("shortsTee");
  const [targetIU, setTargetIU] = useState<number>(1000);
  const [fine, setFine] = useState<FineTune>({});
  const [settingsOpen, { open: openSettings, close: closeSettings }] = useDisclosure(false);

  // Location
  const [geo, setGeo] = useState<{ lat: number; lon: number } | null>(null);
  const [locStatus, setLocStatus] = useState<LocStatus>("idle");
  const [showManual, setShowManual] = useState(false);
  const [latInput, setLatInput] = useState<number | string>("");
  const [lonInput, setLonInput] = useState<number | string>("");

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocStatus("unsupported");
      setShowManual(true);
      return;
    }
    setLocStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setShowManual(false);
        setLocStatus("idle");
      },
      (err) => {
        setLocStatus(err.code === err.PERMISSION_DENIED ? "denied" : "error");
        setShowManual(true);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  }, []);

  // If permission was already granted earlier, fetch quietly (no surprise prompt otherwise).
  useEffect(() => {
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((status) => {
        if (status.state === "granted") locate();
      })
      .catch(() => {});
  }, [locate]);

  const openManual = () => {
    if (geo) {
      setLatInput(geo.lat);
      setLonInput(geo.lon);
    }
    setShowManual(true);
  };

  // ---- Derived values -----------------------------------------------------------
  const [date = "", timeZone = "UTC", nowStr = "720"] = env ? env.split("|") : [];
  const nowMin = Number(nowStr);

  const manualCoords =
    typeof latInput === "number" && typeof lonInput === "number"
      ? { lat: latInput, lon: lonInput }
      : null;
  const coords = showManual ? manualCoords : geo;
  const lat = coords?.lat;
  const lon = coords?.lon;
  const altitudeM = fine.altitudeM ?? 0;

  // Sunrise/sunset + best window for today at this location (≈1 ms; recomputed only
  // when the day, place or altitude changes — not on every slider move).
  const dayWindow = useMemo(
    () =>
      env !== null && lat !== undefined && lon !== undefined
        ? getDayWindow({ date, timeZone, latitude: lat, longitude: lon, altitudeM })
        : null,
    [env, date, timeZone, lat, lon, altitudeM],
  );

  const range = sliderRange(dayWindow);
  const minutes = snap(minutesOverride ?? defaultMinutes(nowMin, range, dayWindow), range);
  const polarNight = dayWindow?.polar === "night";

  const result =
    env && coords
      ? calculateExposure({
          latitude: coords.lat,
          longitude: coords.lon,
          timeZone,
          date,
          localTime: polarNight ? "12:00" : toHHMM(minutes),
          skinType,
          bodyAreaFraction: CLOTHING_PRESETS[clothing],
          targetIU,
          ...fine,
        })
      : null;

  const selectedSkin = SKIN_TYPES.find((s) => s.type === skinType);
  const fineTuneCount = Object.values(fine).filter((v) => v !== undefined).length;

  return (
    <Container size={480} py="md">
      <Stack gap="lg">
        <Stack gap={2}>
          <Title order={2}>Vitamin D Sun Calculator</Title>
          <Text size="sm" c="dimmed">
            How many minutes of sun you need, and how that compares with a modelled burn limit.
          </Text>
        </Stack>

        {env === null ? (
          <Skeleton height={520} radius="xl" />
        ) : (
          <>
            <ResultPanel result={result} />

            {/* Time of day */}
            <Stack gap={6}>
              <Text fw={600} size="sm">
                Time of day
              </Text>

              {polarNight ? (
                <Text size="sm" c="dimmed">
                  The sun does not rise today at this location, so there is no vitamin D from
                  sunlight.
                </Text>
              ) : (
                <Box px="md" pt="lg" pb="xl">
                  <Slider
                    min={range.min}
                    max={range.max}
                    step={SLIDER_STEP}
                    value={minutes}
                    onChange={setMinutesOverride}
                    marks={buildMarks(range.min, range.max)}
                    label={(v) => formatClock(v)}
                    labelAlwaysOn
                    color="orange"
                  />
                </Box>
              )}

              {dayWindow && !polarNight && (
                <Stack gap={2}>
                  <Text size="xs" c="dimmed">
                    {dayWindow.polar === "day"
                      ? "The sun stays up all day here."
                      : `Sunrise ${formatClock(dayWindow.sunriseMin ?? 0)} · Sunset ${formatClock(
                          dayWindow.sunsetMin ?? 0,
                        )}`}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {dayWindow.goodStartMin !== null && dayWindow.goodEndMin !== null
                      ? `Best sun for vitamin D today: ${formatClock(
                          dayWindow.goodStartMin,
                        )} to ${formatClock(dayWindow.goodEndMin)}`
                      : "The sun never gets high enough for vitamin D today at this location."}
                  </Text>
                </Stack>
              )}
              <Text size="xs" c="dimmed">
                Your local time, today. Starts exposure at that time.
              </Text>
            </Stack>

            {/* Skin type */}
            <Stack gap={8}>
              <Text fw={600} size="sm">
                Skin type
              </Text>
              <Group justify="space-between" wrap="nowrap">
                {SKIN_TYPES.map((s) => {
                  const active = s.type === skinType;
                  return (
                    <UnstyledButton
                      key={s.type}
                      aria-label={`Skin type ${s.roman}`}
                      aria-pressed={active}
                      onClick={() => setSkinType(s.type)}
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        background: s.color,
                        border: "1px solid rgba(0,0,0,0.18)",
                        outline: active ? "3px solid var(--mantine-color-orange-6)" : "none",
                        outlineOffset: 2,
                      }}
                    />
                  );
                })}
              </Group>
              {selectedSkin && (
                <Text size="xs" c="dimmed">
                  Type {selectedSkin.roman}: {selectedSkin.blurb}
                </Text>
              )}
              {selectedSkin && selectedSkin.type >= 4 && (
                <Text size="xs" c="dimmed">
                  Darker skin may need much longer than shown: some reviews report several times
                  more UVB than for fair skin.
                </Text>
              )}
            </Stack>

            {/* Clothing */}
            <Stack gap={8}>
              <Text fw={600} size="sm">
                Skin showing
              </Text>
              <SimpleGrid cols={2} spacing="xs">
                {CLOTHING_OPTIONS.map((c) => {
                  const active = c.key === clothing;
                  return (
                    <UnstyledButton
                      key={c.key}
                      aria-pressed={active}
                      onClick={() => setClothing(c.key)}
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        border: `2px solid ${
                          active
                            ? "var(--mantine-color-orange-6)"
                            : "var(--mantine-color-default-border)"
                        }`,
                        background: active ? "var(--mantine-color-orange-light)" : "transparent",
                      }}
                    >
                      <Text fw={600} size="sm">
                        {c.title}
                      </Text>
                      <Text size="xs" c="dimmed">
                        ~{c.percent}% of skin
                      </Text>
                    </UnstyledButton>
                  );
                })}
              </SimpleGrid>
            </Stack>

            {/* Target */}
            <Stack gap={6}>
              <Text fw={600} size="sm">
                Vitamin D target (IU)
              </Text>
              <SegmentedControl
                fullWidth
                size="xs"
                data={TARGETS.map((n) => ({ value: String(n), label: n.toLocaleString("en-US") }))}
                value={String(targetIU)}
                onChange={(v) => setTargetIU(Number(v))}
              />
              {targetIU >= 4000 && (
                <Text size="xs" c="dimmed">
                  4,000 IU is the usual daily upper limit for supplements and often needs more sun
                  than is safe. Check the burn limit.
                </Text>
              )}
            </Stack>

            {/* Location */}
            <Paper withBorder p="sm" radius="md">
              <Stack gap="xs">
                <Group justify="space-between" wrap="nowrap">
                  <Group gap={6} wrap="nowrap">
                    <IconMapPin size={16} />
                    <Text size="sm">
                      {coords
                        ? `${coords.lat.toFixed(2)}°, ${coords.lon.toFixed(2)}°`
                        : "Location not set"}
                    </Text>
                  </Group>
                  <Button
                    size="xs"
                    variant="light"
                    leftSection={<IconCurrentLocation size={14} />}
                    loading={locStatus === "locating"}
                    onClick={locate}
                  >
                    Use my location
                  </Button>
                </Group>

                {locStatus === "denied" && (
                  <Text size="xs" c="red">
                    Location is blocked in your browser. Enter your coordinates instead.
                  </Text>
                )}
                {locStatus === "error" && (
                  <Text size="xs" c="red">
                    Could not get your location. Enter your coordinates instead.
                  </Text>
                )}
                {locStatus === "unsupported" && (
                  <Text size="xs" c="red">
                    This browser cannot share its location. Enter your coordinates instead.
                  </Text>
                )}

                {showManual ? (
                  <>
                    <Group grow align="flex-start">
                      <NumberInput
                        label="Latitude"
                        placeholder="e.g. 9.08"
                        min={-90}
                        max={90}
                        decimalScale={4}
                        value={latInput}
                        onChange={setLatInput}
                      />
                      <NumberInput
                        label="Longitude"
                        placeholder="e.g. 7.40"
                        min={-180}
                        max={180}
                        decimalScale={4}
                        value={lonInput}
                        onChange={setLonInput}
                      />
                    </Group>
                    <Text size="xs" c="dimmed">
                      Use the place where you are now: times are in your device&apos;s time zone.
                    </Text>
                  </>
                ) : (
                  <Button variant="subtle" size="compact-xs" onClick={openManual}>
                    Enter coordinates manually
                  </Button>
                )}
              </Stack>
            </Paper>

            <Button
              variant="light"
              color="gray"
              leftSection={<IconAdjustmentsHorizontal size={16} />}
              onClick={openSettings}
            >
              More settings{fineTuneCount > 0 ? ` (${fineTuneCount} set)` : ""}
            </Button>

            <MoreSettingsModal
              opened={settingsOpen}
              onClose={closeSettings}
              value={fine}
              onChange={setFine}
            />
          </>
        )}
      </Stack>
    </Container>
  );
}