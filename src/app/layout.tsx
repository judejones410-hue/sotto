import type { Metadata, Viewport } from "next";
import { Fragment_Mono } from "next/font/google";
import "./globals.css";
import { DESCRIPTION, NAME, TAGLINE } from "@/lib/brand";
import { BOOT_SCRIPT } from "@/lib/mode";
import { Loader } from "@/components/loader";
import { SiteHeader } from "@/components/site-header";
import { ScrollProgress } from "@/components/scroll-progress";
import { Reveals } from "@/components/reveals";

// Fragment Mono labels, counts and measures. The display face, Boska, comes from Fontshare
// (linked in <head> below) because it is not on Google Fonts.
const mono = Fragment_Mono({ variable: "--font-mono", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: { default: `${NAME} — ${TAGLINE}`, template: `%s · ${NAME}` },
  description: DESCRIPTION,
  openGraph: { title: `${NAME} — ${TAGLINE}`, description: DESCRIPTION, type: "website" },
  twitter: { card: "summary_large_image", title: `${NAME} — ${TAGLINE}`, description: DESCRIPTION },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
    { media: "(prefers-color-scheme: light)", color: "#e4e2dc" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={mono.variable} data-mode="hushed" suppressHydrationWarning>
      <head>
        {/* Sets the saved voice and the "already entered" flag before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=boska@300,400,700,301,401,701&display=swap"
        />
      </head>
      <body id="top">
        <Loader />
        <SiteHeader />
        <ScrollProgress />
        <Reveals />
        {children}
      </body>
    </html>
  );
}
