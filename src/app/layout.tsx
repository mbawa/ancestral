import type { Metadata, Viewport } from "next";
import '@mantine/core/styles.css';
import { ColorSchemeScript, DirectionProvider, MantineProvider, mantineHtmlProps } from '@mantine/core';
import { Notifications } from "@mantine/notifications";
import BottomNav from "@/components/nav/BottomNav";
import SiteHeader from "@/components/nav/SiteHeader";


export const metadata: Metadata = {
  title: "Ancestral",
  description: "Live as Mother Nature Intended",
};

// viewport-fit=cover lets the bottom tab bar sit correctly above the iPhone home indicator.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <DirectionProvider>
          <MantineProvider>
            <Notifications />
            <SiteHeader />
            <main>{children}</main>
            <BottomNav />
          </MantineProvider>
        </DirectionProvider>
      </body>
    </html>
  );
}