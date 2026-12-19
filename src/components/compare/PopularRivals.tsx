import { Paper, Stack, Title } from "@mantine/core";
import AppLink from "@/components/shared/AppLink";

export interface RivalLink {
  href: string;
  label: string;
}

export default function PopularRivals({ links }: { links: RivalLink[] }) {
  if (links.length === 0) return null;
  return (
    <Paper withBorder radius="md" p="md">
      <Title order={2} fz="lg" mb="sm">Popular rivals</Title>
      <Stack gap={8}>
        {links.map((l) => (
          <AppLink key={l.href} href={l.href}>{l.label}</AppLink>
        ))}
      </Stack>
    </Paper>
  );
}