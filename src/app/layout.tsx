import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE = "https://canisurvivehere.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Can I Survive Here? — A reality check for Indian city salaries",
    template: "%s · Can I Survive Here?",
  },
  description:
    "A brutally realistic lifestyle & financial simulator for Indian cities. Find out what your salary actually buys in Bangalore, Mumbai, Hyderabad, Pune, Delhi NCR and more.",
  keywords: [
    "cost of living India",
    "salary calculator India",
    "Bangalore cost of living",
    "Mumbai salary",
    "is my salary enough",
    "city comparison India",
  ],
  openGraph: {
    title: "Can I Survive Here?",
    description:
      "What will your life actually look like on this salary, in this city? Find out in 2 minutes.",
    url: SITE,
    siteName: "Can I Survive Here?",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: "Can I Survive Here?" },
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
        {children}
      </body>
    </html>
  );
}
