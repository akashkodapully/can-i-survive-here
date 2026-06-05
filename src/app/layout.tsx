import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE = "https://relocatewise.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "RelocateWise — Can you actually afford your dream city?",
    template: "%s · RelocateWise",
  },
  description:
    "A brutally realistic life affordability simulator for 50+ global cities. Find out what your salary actually buys — in your own currency — from Bangalore and Mumbai to New York, London, Dubai, Tokyo and more.",
  keywords: [
    "cost of living calculator",
    "city comparison",
    "relocation calculator",
    "salary in New York vs London",
    "is my salary enough",
    "global cost of living",
    "expat budget calculator",
  ],
  openGraph: {
    title: "RelocateWise",
    description:
      "Compare 50+ global cities. Simulate your future. Understand the real cost of your choices.",
    url: SITE,
    siteName: "RelocateWise",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "RelocateWise" },
};

export const viewport: Viewport = {
  themeColor: "#070b14",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen">
        <div className="pointer-events-none fixed inset-0 -z-10 bg-grid-pattern [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        {/* Subtle film grain — a small, intentional texture for depth */}
        <div className="noise-overlay pointer-events-none fixed inset-0 -z-10 opacity-[0.035] mix-blend-soft-light" />
        {children}
      </body>
    </html>
  );
}
