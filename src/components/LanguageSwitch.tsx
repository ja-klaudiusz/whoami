"use client";

import classNames from "classnames";
import Link from "next/link";

import { trackEvent } from "@/analytics/measuring";
import { useAddressEntry } from "@/hooks/useAddressEntry";
import type { Locale } from "@/i18n/routing";

type LanguageSwitchProps = Readonly<{
  /** The language the switch leads to. */
  locale: Locale;
  /** The accessible name of the switch. */
  label: string;
  /** The page in the other language for an address without a chapter. */
  href: string;
  /** The address of the sheet of each chapter in the other language. */
  chapterEntries: readonly Readonly<{ href: string; languageHref: string }>[];
}>;

/** Leads to the page open now, in the other language. */
export function LanguageSwitch({ locale, label, href, chapterEntries }: LanguageSwitchProps) {
  const entry = useAddressEntry(chapterEntries);

  // Language switching crosses root layouts and triggers a full page load, so prefetching is
  // disabled. https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#caveats
  return (
    <Link
      href={entry?.languageHref ?? href}
      prefetch={false}
      lang={locale}
      aria-label={label}
      onClick={() => {
        trackEvent("language_change", { language: locale });
      }}
      className={classNames(
        "flex items-center justify-center",
        "size-11",
        "font-mono text-[15px]/[1.4] font-medium",
        "[&:hover]:bg-yellow [&:hover]:text-on-yellow",
      )}
    >
      {locale.toUpperCase()}
    </Link>
  );
}
