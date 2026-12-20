import type { ReactNode } from "react";

import type { Locale } from "@/i18n/routing";
import { anton, archivo, plexMono } from "@/styles/fonts";

import "@/app/globals.css";

type RootDocumentProps = Readonly<{
  locale: Locale;
  children: ReactNode;
}>;

export function RootDocument({ locale, children }: RootDocumentProps) {
  return (
    <html lang={locale} className={`${anton.variable} ${archivo.variable} ${plexMono.variable}`}>
      <body className="bg-desk font-sans text-base/[1.36] text-ink">{children}</body>
    </html>
  );
}
