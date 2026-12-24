import classNames from "classnames";
import type { ReactNode } from "react";

import { CropMarks } from "@/components/print/CropMarks";
import { Rail } from "@/components/print/Rail";
import { RegisterMark } from "@/components/print/RegisterMark";
import { Swatches } from "@/components/print/Swatches";

type CvPaperProps = Readonly<{
  /** The note at the start of the rail at the top. */
  label: string;
  /** The number of the sheet, at the end of the rail at the top. */
  page: string;
  /** The name in the middle of the rail at the foot. */
  author: string;
  /** The note beside the inks, at the start of the rail at the foot. */
  proof: string;
  children: ReactNode;
}>;

/**
 * One A4 sheet of the CV, with the marks of the print. It prints as it is, one sheet to a page, and
 * the PDF script checks that its content still fits the page.
 */
export function CvPaper({ label, page, author, proof, children }: CvPaperProps) {
  return (
    <div
      data-cv-page=""
      className={classNames(
        "relative flex flex-col",
        // Just short of A4, so that rounding never pushes a sheet over onto another page.
        "min-h-[296.5mm] px-[13mm] pt-[10mm] pb-[9mm]",
        "bg-paper text-[13px]/[1.37] tracking-[-0.014em]",
        "compact-screen:min-h-0 compact-screen:p-[5.5vw] compact-screen:text-[14px]/[1.37]",
        "print:break-inside-avoid print:not-first:break-before-page",
      )}
    >
      {/* Outside the sheet, so the edge of the page trims them off. */}
      <span className="print:hidden">
        <CropMarks />
      </span>
      <Rail className="border-b border-ink pb-2.5">
        <span>{label}</span>
        <span>{page}</span>
      </Rail>
      {children}
      <Rail className="mt-auto border-t border-ink pt-2.5 compact-screen:mt-4">
        {/* The ends take an equal share, so the name stands in the middle. */}
        <span className="flex flex-1 items-center gap-3">
          <Swatches />
          {proof}
        </span>
        <span>{author}</span>
        <span className="flex flex-1 justify-end">
          <RegisterMark className="size-5" />
        </span>
      </Rail>
    </div>
  );
}
