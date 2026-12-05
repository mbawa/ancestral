import { Breadcrumbs, Text } from "@mantine/core";
import AppLink from "./AppLink";

export interface Crumb {
  label: string;
  href?: string;
}

export default function FoodBreadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumbs separator="/" separatorMargin={6} aria-label="Breadcrumb">
      {items.map((c) =>
        c.href ? (
          <AppLink key={c.label} href={c.href}>{c.label}</AppLink>
        ) : (
          <Text key={c.label} fz="sm" c="dimmed">{c.label}</Text>
        ),
      )}
    </Breadcrumbs>
  );
}