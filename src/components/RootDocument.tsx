import classNames from "classnames";
import type { ReactNode } from "react";

import { MotionProvider } from "@/components/MotionProvider";
import { ReadingScript } from "@/components/ReadingScript";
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
      className={classNames(
        anton.variable,
        geist.variable,
        geistMono.variable,
        // A modal dialog holds the page still behind it, and the gutter keeps the place of the
        // scrollbar it hides: https://developer.mozilla.org/en-US/docs/Web/CSS/scrollbar-gutter
        "has-[dialog:modal]:scrollbar-gutter-stable has-[dialog:modal]:overflow-hidden",
      )}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <ReadingScript />
      </head>
      {/* The sheets of the CV fill their pages, and the paper fills what rounding leaves below them. */}
      <body className="bg-desk font-sans text-base/[1.36] text-ink print:has-data-cv-page:bg-paper">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
