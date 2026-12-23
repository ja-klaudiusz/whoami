"use client";

import classNames from "classnames";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getChapterAt, type Chapter } from "@/config/sheets";
import type { Locale } from "@/i18n/routing";

type LanguageSwitchProps = Readonly<{
  /** The language the switch leads to. */
  locale: Locale;
  /** The accessible name of the switch. */
  label: string;
  /** The page in the other language for an address without a chapter. */
  href: string;
  /** The sheet of each chapter in the other language. */
  chapterHrefs: Readonly<Record<Chapter, string>>;
}>;

/**
 * Leads to the page open now, in the other language. The sheets share one layout, which does not
 * re-render when the address changes, so the switch reads the address itself:
 * https://nextjs.org/docs/app/api-reference/file-conventions/layout#pathname
 */
export function LanguageSwitch({ locale, label, href, chapterHrefs }: LanguageSwitchProps) {
  const chapter = getChapterAt(usePathname());

  // Language switching crosses root layouts and triggers a full page load, so prefetching is
  // disabled. https://nextjs.org/docs/app/api-reference/file-conventions/route-groups#caveats
  return (
    <Link
      href={chapter ? chapterHrefs[chapter] : href}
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
