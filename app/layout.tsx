import type { Metadata } from "next";

import "leaflet/dist/leaflet.css";
import "./globals.css";

import { SITE_TITLE } from "@/lib/site-config";

export const metadata: Metadata = {
  title: {
    default: `${SITE_TITLE} | Hyttekart`,
    template: `%s | ${SITE_TITLE}`,
  },
  description:
    "Offentleg webapp med kart over hyttene på Aspond, detaljinformasjon om eigedomane og eit eige adminområde for innlegging.",
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="nn">
      <body>{children}</body>
    </html>
  );
}
