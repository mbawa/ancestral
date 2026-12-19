import type { ReactNode } from "react";
import { Group, Stack, Text, Title } from "@mantine/core";
import AppLink from "@/components/shared/AppLink";

interface Props {
  title: string;
  subtitle?: string;
  href: string;
  linkLabel?: string;
  children: ReactNode;
}

/** A home page block: heading, optional subtitle, a "View all" link, then the content. */
export default function HomeSection({ title, subtitle, href, linkLabel = "View all", children }: Props) {
  return (
    <Stack gap="sm">
      <Group justify="space-between" align="flex-end" wrap="nowrap">
        <div>
          <Title order={2} fz="xl">{title}</Title>
          {subtitle && <Text fz="sm" c="dimmed">{subtitle}</Text>}
        </div>
        <AppLink href={href}>{linkLabel}</AppLink>
      </Group>
      {children}
    </Stack>
  );
}