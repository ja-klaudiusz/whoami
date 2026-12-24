"use client";

import classNames from "classnames";

import { useAddressEntry } from "@/hooks/useAddressEntry";

type EditionLineProps = Readonly<{
  /** The line for a page without a chapter, such as the cover. */
  edition: string;
  /** The line for the sheet of each chapter: its number, out of all of them, and its name. */
  chapterEntries: readonly Readonly<{ href: string; line: string }>[];
}>;

/** Names the edition, or the sheet open in the address. */
export function EditionLine({ edition, chapterEntries }: EditionLineProps) {
  const entry = useAddressEntry(chapterEntries);

  return (
    <span
      className={classNames(
        "absolute left-1/2 -translate-x-1/2",
        "font-mono text-[12px]/[1.4] font-medium tracking-[0.04em] uppercase",
        "compact:hidden",
      )}
    >
      {entry?.line ?? edition}
    </span>
  );
}
