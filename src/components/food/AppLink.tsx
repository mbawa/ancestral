"use client";

import Link from "next/link";
import { Anchor } from "@mantine/core";
import type { ReactNode } from "react";

/**
 * Mantine Anchor rendered as a Next Link. Lives in a client component because
 * a server component cannot pass `Link` as Anchor's `component` prop.
 */
export default function AppLink({ href, children, fz = "sm" }: { href: string; children: ReactNode; fz?: string }) {
  return (
    <Anchor component={Link} href={href} fz={fz}>
      {children}
    </Anchor>
  );
}