import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Desmond & Deborah",
  description: "Together in love — 27 December 2026",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
