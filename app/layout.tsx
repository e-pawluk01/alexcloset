import type { Metadata, Viewport } from "next";
import Patterns from "@/components/patterns";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alex's Closet",
  description: "A dress-up game made from Alex's real wardrobe.",
  appleWebApp: { capable: true, title: "Alex's Closet", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffd42e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- the coord card draws text on a canvas, which needs the real family names */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=DotGothic16&family=Jersey+10&family=Pixelify+Sans:wght@400;600;700&family=Reggae+One&display=swap" />
      </head>
      <body>
        <Patterns />
        {children}
      </body>
    </html>
  );
}
