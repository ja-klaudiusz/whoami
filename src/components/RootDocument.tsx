import classNames from "classnames";
import type { ReactNode } from "react";

import { MotionProvider } from "@/components/MotionProvider";
import { ThemeScript } from "@/components/ThemeScript";
import type { Locale } from "@/i18n/routing";
import { anton, geist, geistMono } from "@/styles/fonts";

import "@/app/globals.css";

type RootDocumentProps = Readonly<{
  locale: Locale;
  children: ReactNode;
}>;

export function RootDocument({ locale, children }: RootDocumentProps) {
  return (
    // The script sets the theme on the element before React takes it over.
    <html
      lang={locale}
      className={classNames(anton.variable, geist.variable, geistMono.variable)}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="bg-desk font-sans text-base/[1.36] text-ink">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
