import classNames from "classnames";
import type { ReactNode } from "react";

import { formatSheetNumber } from "@/utils/format";

type CvSectionProps = Readonly<{
  /** The place of the section in the CV, counted from 1. */
  number: number;
  title: string;
  children: ReactNode;
}>;

/** A part of the CV under a numbered heading. */
export function CvSection({ number, title, children }: CvSectionProps) {
  return (
    <section>
      <h2
        className={classNames(
          "mt-4.25 flex items-center gap-3",
          "border-b border-ink pb-1.75",
          "font-display text-[28px]/[1.1] uppercase",
          "compact-screen:text-2xl",
        )}
      >
        <span
          aria-hidden="true"
          className="bg-yellow px-1.75 py-1 font-mono text-xs/[1.35] font-semibold text-on-yellow"
        >
          {formatSheetNumber(number)}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
