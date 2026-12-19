"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Anchor, Box, Button, Container, Group, Menu } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import { EXPLORE_PREFIXES, GOALS_PREFIX, LIBRARY_LINKS, TOOL_LINKS, isActive } from "./nav-config";

/**
 * Top bar. Phones: just the logo (the bottom tab bar does the navigating), scrolls away.
 * Desktop: logo plus Goals and an Explore menu that opens on hover; sticky.
 */
export default function SiteHeader() {
  const pathname = usePathname();
  const onGoals = isActive(pathname, [GOALS_PREFIX]);
  const onExplore = isActive(pathname, EXPLORE_PREFIXES);

  return (
    <Box
      component="header"
      bg="var(--mantine-color-body)"
      pos={{ base: "static", sm: "sticky" }}
      top={0}
      style={{ zIndex: 90, borderBottom: "1px solid var(--mantine-color-default-border)" }}
    >
      <Container size="lg" h={52}>
        <Group justify="space-between" h="100%" wrap="nowrap">
          <Anchor component={Link} href="/" fw={800} fz="xl" c="inherit" underline="never">
            Ancestral
          </Anchor>

          <Group gap="xs" visibleFrom="sm" component="nav" aria-label="Main">
            <Button component={Link} href="/" variant={pathname === "/" ? "light" : "subtle"} color="gray">
              Home
            </Button>
            <Button component={Link} href="/goals" variant={onGoals ? "light" : "subtle"} color="gray">
              Goals
            </Button>
            <Menu trigger="hover" openDelay={80} closeDelay={150} position="bottom-start" withinPortal>
              <Menu.Target>
                <Button
                  component={Link}
                  href="/explore"
                  variant={onExplore ? "light" : "subtle"}
                  color="gray"
                  rightSection={<IconChevronDown size={14} />}
                >
                  Explore
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Label>Library</Menu.Label>
                {LIBRARY_LINKS.map((l) => (
                  <Menu.Item key={l.href} component={Link} href={l.href}>
                    {l.label}
                  </Menu.Item>
                ))}
                <Menu.Divider />
                <Menu.Label>Tools</Menu.Label>
                {TOOL_LINKS.map((l) => (
                  <Menu.Item key={l.href} component={Link} href={l.href}>
                    {l.label}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Container>
    </Box>
  );
}