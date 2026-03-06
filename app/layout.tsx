import type { Metadata } from "next";

import "leaflet/dist/leaflet.css";
import "./globals.css";

import { getLanguageOption } from "@/lib/i18n";
import { getPreferredLanguage } from "@/lib/i18n-server";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const language = await getPreferredLanguage();
  const languageOption = getLanguageOption(language);

  return (
    <html lang={languageOption.htmlLang}>
      <body>{children}</body>
    </html>
  );
}
