import type { ReactNode } from "react";

import { MotionProvider } from "@/components/MotionProvider";
import type { Locale } from "@/i18n/routing";
import { anton, geist, geistMono } from "@/styles/fonts";

import "@/app/globals.css";

type RootDocumentProps = Readonly<{
  locale: Locale;
  children: ReactNode;
}>;

export function RootDocument({ locale, children }: RootDocumentProps) {
  return (
    <html lang={locale} className={`${anton.variable} ${geist.variable} ${geistMono.variable}`}>
      <body className="bg-desk font-sans text-base/[1.36] text-ink">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
