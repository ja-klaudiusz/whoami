import { getTranslations } from "next-intl/server";
import { Fragment, type ReactNode } from "react";
import { LuArrowUpRight } from "react-icons/lu";

import { Assembly, type Scenario } from "@/assembly";
import { CropMarks } from "@/components/print/CropMarks";
import { Rail } from "@/components/print/Rail";
import { RegisterMark } from "@/components/print/RegisterMark";
import { Swatches } from "@/components/print/Swatches";
import type { SheetStep } from "@/components/sheet/sheetScenario";
import { getSheetNumber, sheetCount, type Chapter } from "@/config/sheets";
import type { Locale } from "@/i18n/routing";
import { formatSheetNumber } from "@/utils/format";

const labelClasses =
  "font-mono text-fluid leading-[1.4] font-medium tracking-[0.035em] uppercase [--fluid-text:clamp(12px,1.19cqw,15px)] compact:[--fluid-text:clamp(11px,3.33cqw,13px)]";

type SheetProps = Readonly<{
  locale: Locale;
  chapter: Chapter;
  scenario: Scenario;
  /** Marks the steps every sheet has. Its scenario must know them all. */
  step: (name: SheetStep) => Readonly<{ "data-step": string }>;
  /** The illustration of the chapter. */
  children: ReactNode;
}>;

/** One chapter of the CV on its own sheet: the story on one side and its illustration on the other. */
export async function Sheet({ locale, chapter, scenario, step, children }: SheetProps) {
  const t = await getTranslations({ locale, namespace: "Sheet" });
  const tChapter = await getTranslations({ locale, namespace: `Chapters.${chapter}` });
  const tCursors = await getTranslations({ locale, namespace: "Cursors" });
  const headingId = `${chapter}-heading`;

  return (
    <section aria-labelledby={headingId} className="mx-auto mb-[5.2vh] w-sheet print:break-inside-avoid compact:mb-5">
      <Assembly scenario={scenario} cursorLabel={(role) => tCursors(role)}>
        <Rail className="h-[clamp(36px,5vh,52px)] px-1 compact:h-[clamp(30px,5svh,43px)] compact:px-1.5 compact-short:h-7.25 wide-short:h-8">
          <RegisterMark className="size-5 compact:size-4.5" />
          <span className="text-ink/77 print:text-ink">
            {t("number", {
              number: formatSheetNumber(getSheetNumber(chapter)),
              total: formatSheetNumber(sheetCount),
              kind: t("career"),
            })}
          </span>
        </Rail>
        <div className="relative">
          <CropMarks />
          <article
            {...step("paper")}
            className="@container relative grid grid-cols-[1.04fr_1fr] items-center gap-x-[6%] bg-paper px-[4%] py-[3.4%] compact:block compact:p-[4%] wide-short:py-[2.6%] assembling:invisible assembling:animate-reveal"
          >
            <div
              {...step("folio")}
              className="col-span-full mb-[3.6cqw] flex justify-between border-b border-ink pb-[1.2cqw] font-mono text-fluid leading-[1.4] font-medium tracking-[0.035em] uppercase [--fluid-text:clamp(12px,1.22cqw,16px)] compact:mb-[5cqw] compact:pb-[3cqw] compact:[--fluid-text:clamp(10px,3cqw,13px)]"
            >
              <span>{t("author")}</span>
              <span>{tChapter("period")}</span>
            </div>
            <div className="min-w-0">
              <div {...step("role")} className={labelClasses}>
                {tChapter("role")}
              </div>
              {/* Printed slightly out of register: the inks show at the edges of the letters. */}
              <h2
                id={headingId}
                {...step("title")}
                className="mt-[1.4cqw] mb-[2cqw] font-display text-[7.6cqw]/none tracking-[-0.02em] wrap-anywhere uppercase [--shift:0.012em] [text-shadow:calc(-1*var(--shift))_0_var(--color-cyan),var(--shift)_0_var(--color-magenta),0_var(--shift)_var(--color-yellow)] compact:mt-[3.7cqw] compact:mb-[4cqw] compact:text-[16cqw]/none"
              >
                {tChapter("heading")}
              </h2>
              <p
                {...step("body")}
                className="max-w-[43ch] text-fluid leading-[1.36] tracking-[-0.3px] text-pretty [--fluid-text:clamp(17px,1.77cqw,22px)] compact:[--fluid-text:clamp(16px,5.25cqw,20px)]"
              >
                {tChapter("body")}
              </p>
              <p
                {...step("note")}
                className="my-[1em] max-w-[52ch] text-fluid leading-[1.36] tracking-[-0.3px] text-pretty [--fluid-text:clamp(16px,1.5cqw,19px)] compact:[--fluid-text:clamp(15.5px,4.7cqw,18px)]"
              >
                {tChapter("note")}
              </p>
              <div {...step("tools")} className={labelClasses}>
                <span {...step("tools-rule")} aria-hidden="true" className="mb-[1em] block border-t border-ink" />
                {/* Each tool is pasted on its own, with the slash before it, and stays whole on its line. */}
                {tChapter("tools")
                  .split(" / ")
                  .map((tool, index) => (
                    <Fragment key={index}>
                      {index > 0 && " "}
                      <span {...step(`tool-${index + 1}`)} className="inline-block">
                        {index > 0 && "/ "}
                        {tool}
                      </span>
                    </Fragment>
                  ))}
              </div>
            </div>
            <div {...step("image")} className="isolate min-w-0 compact:mt-[6cqw]">
              {children}
            </div>
          </article>
        </div>
        <Rail
          {...step("navigation")}
          className="h-13 px-1 compact:h-11.75 compact:px-1.5 assembling:invisible assembling:animate-reveal"
        >
          <Swatches />
          <a
            {...step("top-link")}
            href="#top"
            className="flex min-h-11 items-center gap-2 text-[13px]/[1.4] font-semibold hover:bg-yellow hover:text-on-yellow print:hidden"
          >
            {t("top")} <LuArrowUpRight size={16} aria-hidden="true" className="-rotate-45" />
          </a>
        </Rail>
      </Assembly>
    </section>
  );
}
