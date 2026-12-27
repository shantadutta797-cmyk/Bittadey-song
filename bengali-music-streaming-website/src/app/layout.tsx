import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { PlayerBar } from "@/components/player/player-bar";
import { PlayerProvider } from "@/components/player/player-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — বাংলা মিউজিক | সব বাংলা গান এক জায়গায়`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "বাংলা গান",
    "bangla music",
    "bangla song",
    "trending bangla song",
    "রবীন্দ্রসংগীত",
    "নজরুলগীতি",
    "বাংলা ব্যান্ড",
    "bangla hip hop",
  ],
  openGraph: {
    title: `${SITE_NAME} — বাংলা মিউজিক`,
    description: "সব ধরনের বাংলা গান এক জায়গায়, ক্লিক করলেই বাজবে।",
    type: "website",
    locale: "bn_BD",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Baloo+Da+2:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <PlayerProvider>
          <SiteHeader />
          <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-6 sm:px-6 sm:pt-8">{children}</main>
          <SiteFooter />
          <PlayerBar />
        </PlayerProvider>
      </body>
    </html>
  );
}
