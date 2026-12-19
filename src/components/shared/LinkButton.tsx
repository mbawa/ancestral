"use client";

import Link from "next/link";
import { Button, type ButtonProps } from "@mantine/core";
import type { ReactNode } from "react";

/**
 * Mantine Button rendered as a Next Link. Lives in a client component because a
 * server component cannot pass `Link` as Button's `component` prop.
 */
export default function LinkButton({
  href, children, ...props
}: { href: string; children: ReactNode } & Omit<ButtonProps, "component">) {
  return (
    <Button component={Link} href={href} {...props}>
      {children}
    </Button>
  );
}