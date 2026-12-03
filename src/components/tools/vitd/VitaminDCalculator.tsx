"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  Box,
  Button,
  Container,
  Group,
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
import { IconAdjustmentsHorizontal, IconSun, IconSunrise, IconSunset2 } from "@tabler/icons-react";
import tzlookup from "tz-lookup";
import { calculateExposure, CLOTHING_PRESETS, getDayWindow } from "@/lib/vitd";
import type { FitzpatrickType } from "@/lib/vitd";
import MoreSettingsModal from "./MoreSettingsModal";
import type { FineTune } from "./MoreSettingsModal";
import LocationChip from "./LocationChip";
import type { LocStatus } from "./LocationChip";
import { ResultNotes, ResultOverlay } from "./ResultPanel";
import SunScene from "./scene/SunScene";
import { VIEW } from "@/lib/sun-scene";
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

// Decorative placeholder place for the scene until a real location is known.
const DEMO_LATITUDE = 15;
const DEMO_LONGITUDE = 0;
const DEMO_MINUTES = 600;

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
  const [manualOpen, setManualOpen] = useState(false);
  const [latInput, setLatInput] = useState<number | string>("");
  const [lonInput, setLonInput] = useState<number | string>("");

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocStatus("unsupported");
      return;
    }
    setLocStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setShowManual(false);
        setManualOpen(false);
        setLocStatus("idle");
      },
      (err) => {
        setLocStatus(err.code === err.PERMISSION_DENIED ? "denied" : "error");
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

  const handleManualOpenChange = (open: boolean) => {
    if (open && !showManual) {
      // Entering manual mode: start from the detected position so nothing disappears.
      if (geo) {
        setLatInput(geo.lat);
        setLonInput(geo.lon);
      }
      setShowManual(true);
    }
    setManualOpen(open);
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
  const dayWindow =
    date !== "" && lat !== undefined && lon !== undefined
      ? getDayWindow({ date, timeZone, latitude: lat, longitude: lon, altitudeM })
      : null;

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
          <Skeleton style={{ aspectRatio: `1 / ${VIEW.aspect}` }} radius="xl" />
        ) : (
          <>
            {/* Hero: the sun scene with the result laid over it */}
            <SunScene
              date={date}
              timeZone={timeZone}
              latitude={coords ? coords.lat : DEMO_LATITUDE}
              longitude={coords ? coords.lon : DEMO_LONGITUDE}
              minutes={coords ? (polarNight ? 720 : minutes) : DEMO_MINUTES}
              cloudCover={fine.cloudCover}
            >
              <ResultOverlay result={result} startLabel={formatClock(minutes)} />
            </SunScene>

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
                    thumbLabel="Time of day"
                    color="orange"
                  />
                </Box>
              )}

              <SimpleGrid cols={2} spacing="xs" style={{ alignItems: "stretch" }}>
                <Stack gap={4} justify="center">
                  {dayWindow && !polarNight ? (
                    <>
                      <Group gap={6} wrap="nowrap">
                        {dayWindow.polar === "day" ? (
                          <>
                            <IconSun size={14} style={{ flexShrink: 0 }} />
                            <Text size="xs">Sun up all day</Text>
                          </>
                        ) : (
                          <>
                            <IconSunrise size={14} style={{ flexShrink: 0 }} />
                            <Text size="xs">{formatClock(dayWindow.sunriseMin ?? 0)}</Text>
                            <IconSunset2 size={14} style={{ flexShrink: 0 }} />
                            <Text size="xs">{formatClock(dayWindow.sunsetMin ?? 0)}</Text>
                          </>
                        )}
                      </Group>
                      <Text size="xs" c="dimmed">
                        {dayWindow.goodStartMin !== null && dayWindow.goodEndMin !== null
                          ? `Best sun: ${formatClock(dayWindow.goodStartMin)} – ${formatClock(
                              dayWindow.goodEndMin,
                            )}`
                          : "No usable vitamin D sun today"}
                      </Text>
                    </>
                  ) : (
                    <Text size="xs" c="dimmed">
                      {polarNight ? "No sunrise today" : "Sun times appear once your location is set"}
                    </Text>
                  )}
                </Stack>

                <LocationChip
                  coords={coords ?? null}
                  timeZone={timeZone}
                  status={locStatus}
                  onLocate={locate}
                  manualOpen={manualOpen}
                  onManualOpenChange={handleManualOpenChange}
                  latInput={latInput}
                  lonInput={lonInput}
                  onLatChange={setLatInput}
                  onLonChange={setLonInput}
                />
              </SimpleGrid>
            </Stack>

            <ResultNotes result={result} />

            {/* Skin type */}
            <Stack gap={8}>
              <Group gap={6} wrap="nowrap" align="baseline">
                <Text fw={600} size="sm" style={{ whiteSpace: "nowrap" }}>
                  Skin type
                </Text>
                {selectedSkin && (
                  <Text
                    size="xs"
                    c="dimmed"
                    truncate
                    title={`Type ${selectedSkin.roman}: ${selectedSkin.blurb}`}
                  >
                    Type {selectedSkin.roman}: {selectedSkin.blurb}
                  </Text>
                )}
              </Group>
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