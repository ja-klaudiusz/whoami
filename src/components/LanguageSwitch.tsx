"use client";

import classNames from "classnames";
import Link from "next/link";

import type { Chapter } from "@/config/sheets";
import { useAddressChapter } from "@/hooks/useAddressChapter";
import type { Locale } from "@/i18n/routing";

type LanguageSwitchProps = Readonly<{
  /** The language the switch leads to. */
  locale: Locale;
  /** The accessible name of the switch. */
  label: string;
  /** The page in the other language for an address without a chapter. */
  href: string;
  /** The address of the sheet of each chapter in the other language. */
  headerByChapter: Readonly<Record<Chapter, { href: string }>>;
}>;

/** Leads to the page open now, in the other language. */
export function LanguageSwitch({ locale, label, href, headerByChapter }: LanguageSwitchProps) {
  const chapter = useAddressChapter();

  // Language switching crosses root layouts and triggers a full page load, so prefetching is
  // disabled. https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#caveats
  return (
    <Link
      href={chapter ? headerByChapter[chapter].href : href}
      prefetch={false}
      lang={locale}
      aria-label={label}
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
