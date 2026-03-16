import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { readMetadataBase } from "../lib/config";

export const metadata: Metadata = {
  title: "Skill Bouncer",
  description: "TSA for skills.",
  metadataBase: readMetadataBase(),
  alternates: {
    canonical: "/"
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
