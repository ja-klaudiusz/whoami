import type { Metadata } from "next";
import type { ReactNode } from "react";

import { anton, archivo, plexMono } from "@/styles/fonts";

import "./globals.css";

export const metadata: Metadata = {
  title: "Klaudiusz Marszałek",
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`${anton.variable} ${archivo.variable} ${plexMono.variable}`}>
      <body className="bg-desk font-sans text-base/[1.36] text-ink">{children}</body>
    </html>
  );
}
