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
import tzlookup from "tz-lookup";
import { calculateExposure, CLOTHING_PRESETS, getDayWindow } from "@/lib/vitd";
import type { FitzpatrickType } from "@/lib/vitd";
import MoreSettingsModal from "./MoreSettingsModal";
import type { FineTune } from "./MoreSettingsModal";
import ResultPanel from "./ResultPanel";
import SunScene from "./scene/SunScene";
import {
  CLOTHING_OPTIONS,
  SKIN_TYPES,
  SLIDER_STEP,
  TARGETS,
  buildMarks,
  defaultMinutes,
  formatClock,
  localNow,
  sliderRange,
  snap,
  targetLabel,
  toHHMM,
} from "./ui-config";
import type { ClothingKey } from "./ui-config";

// ---- Client-only "now" without effects/hydration issues ----------------------------
// Server snapshot is null (skeleton). On the client we read the current instant once
// (whole minutes since the epoch). It is converted to the LOCATION's date and time below.
function subscribeNoop() {
  return () => {};
}
function getEnvSnapshot(): number | null {
  return Math.floor(Date.now() / 60000);
}
function getServerEnvSnapshot(): number | null {
  return null;
}

/** IANA time zone for coordinates (offline lookup). Falls back to UTC on invalid input. */
function tzFor(lat: number, lon: number): string {
  try {
    return tzlookup(lat, lon);
  } catch {
    return "UTC";
  }
}

type LocStatus = "idle" | "locating" | "denied" | "unsupported" | "error";

export default function VitaminDCalculator() {
  const env = useSyncExternalStore<number | null>(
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
  const manualCoords =
    typeof latInput === "number" && typeof lonInput === "number"
      ? { lat: latInput, lon: lonInput }
      : null;
  const coords = showManual ? manualCoords : geo;
  const lat = coords?.lat;
  const lon = coords?.lon;
  const altitudeM = fine.altitudeM ?? 0;

  // Time zone, today's date and "now" all come from the COORDINATES, so manual
  // coordinates for another place behave correctly.
  const timeZone = coords ? tzFor(coords.lat, coords.lon) : "UTC";
  const now = env !== null ? localNow(env, timeZone) : { date: "", minutes: 720 };
  const date = now.date;
  const nowMin = now.minutes;

  // Sunrise/sunset + best window for today at this location (≈1 ms; recomputed only
  // when the day, place or altitude changes — not on every slider move).
  const dayWindow = useMemo(
    () =>
      date !== "" && lat !== undefined && lon !== undefined
        ? getDayWindow({ date, timeZone, latitude: lat, longitude: lon, altitudeM })
        : null,
    [date, timeZone, lat, lon, altitudeM],
  );

  const range = sliderRange(dayWindow);
  const minutes = snap(minutesOverride ?? defaultMinutes(nowMin, range, dayWindow), range);
  const polarNight = dayWindow?.polar === "night";

  const result =
    env !== null && coords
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

              {coords && date !== "" && (
                <SunScene
                  date={date}
                  timeZone={timeZone}
                  latitude={coords.lat}
                  longitude={coords.lon}
                  minutes={polarNight ? 720 : minutes}
                  cloudCover={fine.cloudCover}
                />
              )}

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
                Local time at your location, today. Starts exposure at that time.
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
                data={TARGETS.map((n) => ({ value: String(n), label: targetLabel(n) }))}
                value={String(targetIU)}
                onChange={(v) => setTargetIU(Number(v))}
              />
              {targetIU === 4000 && (
                <Text size="xs" c="dimmed">
                  4,000 IU is the usual daily upper limit for supplements (US Institute of
                  Medicine). Sun alone rarely reaches it within the burn limit.
                </Text>
              )}
              {targetIU >= 5000 && (
                <Text size="xs" c="dimmed">
                  Some vitamin D advocates use 5,000 IU a day (Vitamin D Council), with 10,000 IU as
                  an upper limit. Sun cannot overdose you, but reaching this takes more UV than the
                  burn limit usually allows.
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

                {coords && (
                  <Text size="xs" c="dimmed">
                    Time zone: {timeZone}
                  </Text>
                )}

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
                      Times and dates are local to these coordinates.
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