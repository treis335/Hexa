import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HEXA — Explore your world",
  description: "Explore, discover and make your mark. A new world is just the beginning.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
