import type { Metadata } from "next";
import '@mantine/core/styles.css';
import { ColorSchemeScript, DirectionProvider, MantineProvider, mantineHtmlProps } from '@mantine/core';
import { Notifications } from "@mantine/notifications";


export const metadata: Metadata = {
  title: "Ancestral",
  description: "Live as Mother Nature Intended",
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
            {children}
          </MantineProvider>
        </DirectionProvider>
      </body>
    </html>
  );
}