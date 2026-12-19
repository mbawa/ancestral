"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Text, UnstyledButton } from "@mantine/core";
import { IconCompass, IconHome, IconTarget } from "@tabler/icons-react";
import { EXPLORE_PREFIXES, GOALS_PREFIX, isActive } from "./nav-config";

const TABS = [
  { label: "Home", href: "/", Icon: IconHome, exact: true, prefixes: [] as string[] },
  { label: "Goals", href: "/goals", Icon: IconTarget, exact: false, prefixes: [GOALS_PREFIX] },
  { label: "Explore", href: "/explore", Icon: IconCompass, exact: false, prefixes: EXPLORE_PREFIXES },
];
// Keep to 4 tabs at most. A "Me" tab (profile, saved results) joins here once it exists.

/** Fixed bottom tab bar, phones only. Respects the iPhone home-indicator safe area. */
export default function BottomNav() {
  const pathname = usePathname();

  return (
    <>
      <Box
        component="nav"
        aria-label="Main"
        hiddenFrom="sm"
        bg="var(--mantine-color-body)"
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 90,
          borderTop: "1px solid var(--mantine-color-default-border)",
          paddingBottom: "env(safe-area-inset-bottom)",
          display: "flex",
        }}
      >
        {TABS.map(({ label, href, Icon, exact, prefixes }) => {
          const active = exact ? pathname === href : isActive(pathname, prefixes);
          return (
            <UnstyledButton
              key={href}
              component={Link}
              href={href}
              aria-current={active ? "page" : undefined}
              style={{
                flex: 1,
                height: 56,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                color: active ? "var(--mantine-primary-color-filled)" : "var(--mantine-color-dimmed)",
              }}
            >
              <Icon size={24} stroke={active ? 2.2 : 1.6} />
              <Text fz={11} fw={active ? 700 : 500} lh={1}>
                {label}
              </Text>
            </UnstyledButton>
          );
        })}
      </Box>
      {/* Spacer so the fixed bar never covers the end of a page. */}
      <Box hiddenFrom="sm" style={{ height: "calc(64px + env(safe-area-inset-bottom))" }} aria-hidden />
    </>
  );
}