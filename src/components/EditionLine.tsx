"use client";

import classNames from "classnames";

import type { Chapter } from "@/config/sheets";
import { useAddressChapter } from "@/hooks/useAddressChapter";

type EditionLineProps = Readonly<{
  /** The line for a page without a chapter, such as the cover. */
  edition: string;
  /** The line for the sheet of each chapter: its number, out of all of them, and its name. */
  headerByChapter: Readonly<Record<Chapter, { line: string }>>;
}>;

/** Names the edition, or the sheet open in the address. */
export function EditionLine({ edition, headerByChapter }: EditionLineProps) {
  const chapter = useAddressChapter();

  return (
    <span
      className={classNames(
        "absolute left-1/2 -translate-x-1/2",
        "font-mono text-[12px]/[1.4] font-medium tracking-[0.04em] uppercase",
        "compact:hidden",
      )}
    >
      {chapter ? headerByChapter[chapter].line : edition}
    </span>
  );
}
