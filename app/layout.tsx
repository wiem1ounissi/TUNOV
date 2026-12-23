
import type { Metadata } from "next";
import "./globals.css";
import SiteAudio from "./components/SiteAudio";

export const metadata: Metadata = {
  title: "TUNOVA — Streetwear",
  description: "TUNOVA. Define your own style.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        {children}
        <SiteAudio />
      </body>
    </html>
  );
}

