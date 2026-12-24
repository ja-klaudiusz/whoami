import classNames from "classnames";
import { getTranslations } from "next-intl/server";
import type { ReactElement, ReactNode } from "react";
import { LuArrowUpRight } from "react-icons/lu";

import { Assembly, type Scenario, type StepMarker } from "@/assembly";
import { SheetLink } from "@/components/navigation/SheetLink";
import { CropMarks } from "@/components/print/CropMarks";
import { Rail } from "@/components/print/Rail";
import { RegisterMark } from "@/components/print/RegisterMark";
import { Swatches } from "@/components/print/Swatches";
import { labelClasses } from "@/components/sheet/sheetClasses";
import type { SheetStep, ToolStep } from "@/components/sheet/sheetScenario";
import { ToolsLine } from "@/components/sheet/ToolsLine";
import { chapterKinds, getNextChapter, getSheetNumber, sheetCount, type Chapter } from "@/config/sheets";
import { getPagePath } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatSheetNumber } from "@/utils/format";

// A smaller illustration leaves the story a wider column. Every other sheet has the illustration
// on the left.
const illustrationSizeClasses = {
  large: { normal: "grid-cols-[1.04fr_1fr]", reversed: "grid-cols-[1fr_1.04fr]" },
  small: { normal: "grid-cols-[1.55fr_1fr]", reversed: "grid-cols-[1fr_1.55fr]" },
} as const;

// A longer title is set smaller, so that it fits its column.
const titleSizeClasses = {
  large: "text-[9.5cqw]/none compact:text-[19cqw]/none",
  medium: "text-[7.6cqw]/none compact:text-[16cqw]/none",
} as const;

const buttonLookClasses = {
  solid: "bg-ink text-paper",
  outline: "border border-ink pointed:border-yellow",
} as const;

/**
 * A button that leads out of the sheet, to the chapter's project or to a demo of it, in a new tab.
 */
export type SheetButton = Readonly<{
  /** Marks the button, which a cursor draws. */
  link: StepMarker;
  /** Marks its label, which a cursor types once the button is drawn. */
  label: StepMarker;
  href: string;
  text: string;
  look: keyof typeof buttonLookClasses;
}>;

type SheetProps = Readonly<{
  locale: Locale;
  chapter: Chapter;
  scenario: Scenario;
  /** How large the title is set, smaller for a longer one. */
  titleSize: keyof typeof titleSizeClasses;
  /** How wide the illustration is set beside the story. Large by default. */
  illustrationSize?: keyof typeof illustrationSizeClasses;
  /** The buttons under the tools, for a chapter of its own. */
  buttons?: readonly SheetButton[];
  /** The illustration of the chapter. */
  children: ReactNode;
}> &
  (
    | Readonly<{
        /** Marks the steps every sheet has. Its scenario must know them all. */
        step: (name: SheetStep) => StepMarker;
        details?: undefined;
      }>
    | Readonly<{
        /**
         * Marks the steps every sheet has, but the parts of the line of tools. Its scenario must
         * know them all.
         */
        step: (name: Exclude<SheetStep, ToolStep>) => StepMarker;
        /**
         * More about the chapter, across the sheet under the story and the illustration, in place
         * of the tools.
         */
        details: ReactElement;
      }>
  );

/**
 * One chapter of the CV on its own sheet: the story on one side and its illustration on the other.
 */
export async function Sheet(props: SheetProps) {
  const { locale, chapter, scenario, titleSize, illustrationSize = "large", buttons, children } = props;
  const step: (name: Exclude<SheetStep, ToolStep>) => StepMarker = props.step;
  const t = await getTranslations({ locale, namespace: "Sheet" });
  const tChapter = await getTranslations({ locale, namespace: `Chapters.${chapter}` });
  const tChapters = await getTranslations({ locale, namespace: "Chapters" });
  const tCursors = await getTranslations({ locale, namespace: "Cursors" });
  const headingId = `${chapter}-heading`;
  // The link in the rail leads on to the next chapter, and from the last one back to the top.
  const next = getNextChapter(chapter);
  // Every other sheet turns its spread around, with the illustration on the left.
  const isReversed = getSheetNumber(chapter) % 2 === 1;
  const side = isReversed ? "reversed" : "normal";

  return (
    <section
      id={`sheet-${chapter}`}
      aria-labelledby={headingId}
      tabIndex={-1}
      className="mx-auto mb-[5.2vh] w-sheet scroll-mt-head outline-none print:break-inside-avoid compact:mb-5"
    >
      <Assembly scenario={scenario} cursorLabel={(role) => tCursors(role)}>
        <Rail
          className={classNames(
            "h-[clamp(36px,5vh,52px)] px-1",
            "compact:h-[clamp(30px,5svh,43px)] compact:px-1.5",
            "compact-short:h-7.25",
            "wide-short:h-8",
          )}
        >
          <RegisterMark className="size-5 compact:size-4.5" />
          <span className="text-ink/77 print:text-ink">
            {t("number", {
              number: formatSheetNumber(getSheetNumber(chapter)),
              total: formatSheetNumber(sheetCount),
              kind: t(chapterKinds[chapter]),
            })}
          </span>
        </Rail>
        <div className="relative">
          <CropMarks />
          <article
            {...step("paper")}
            className={classNames(
              "@container relative grid items-center gap-x-[6%]",
              illustrationSizeClasses[illustrationSize][side],
              "px-[4%] py-[3.4%]",
              "bg-paper",
              "compact:block compact:p-[4%]",
              "wide-short:py-[2.6%]",
              "assembling:invisible assembling:animate-reveal",
            )}
          >
            <div
              {...step("folio")}
              className={classNames(
                "col-span-full flex justify-between",
                "mb-[3.6cqw] border-b border-ink pb-[1.2cqw]",
                "font-mono leading-[1.4] font-medium tracking-[0.035em] uppercase",
                "text-fluid [--fluid-text:clamp(12px,1.22cqw,16px)]",
                "compact:mb-[5cqw] compact:pb-[3cqw] compact:[--fluid-text:clamp(10px,3cqw,13px)]",
              )}
            >
              <span>{t("author")}</span>
              <span>{tChapter("period")}</span>
            </div>
            <div className={isReversed ? "col-start-2 min-w-0" : "min-w-0"}>
              <div {...step("role")} className={labelClasses}>
                {tChapter("role")}
              </div>
              {/* Printed slightly out of register: the inks show at the edges of the letters. */}
              <h2
                id={headingId}
                {...step("title")}
                className={classNames(
                  "mt-[1.4cqw] mb-[2cqw]",
                  "font-display",
                  titleSizeClasses[titleSize],
                  "tracking-[-0.02em] wrap-anywhere uppercase",
                  "[--shift:0.012em]",
                  "[text-shadow:calc(-1*var(--shift))_0_var(--color-cyan),var(--shift)_0_var(--color-magenta),0_var(--shift)_var(--color-yellow)]",
                  "compact:mt-[3.7cqw] compact:mb-[4cqw]",
                )}
              >
                {tChapter("heading")}
              </h2>
              <p
                {...step("body")}
                className={classNames(
                  "max-w-[43ch]",
                  "leading-[1.36] tracking-[-0.3px] text-pretty",
                  "text-fluid [--fluid-text:clamp(17px,1.77cqw,22px)]",
                  "compact:[--fluid-text:clamp(16px,5.25cqw,20px)]",
                )}
              >
                {tChapter("body")}
              </p>
              <p
                {...step("note")}
                className={classNames(
                  "my-[1em] max-w-[52ch]",
                  "leading-[1.36] tracking-[-0.3px] text-pretty",
                  "text-fluid [--fluid-text:clamp(16px,1.5cqw,19px)]",
                  "compact:[--fluid-text:clamp(15.5px,4.7cqw,18px)]",
                )}
              >
                {tChapter("note")}
              </p>
              {props.details === undefined && <ToolsLine step={props.step} tools={tChapter("tools")} />}
              {buttons && (
                <div className="mt-6 flex flex-wrap gap-3 print:hidden compact:mt-3.75">
                  {buttons.map(({ link, label, href, text, look }) => (
                    <a
                      key={href}
                      {...link}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={classNames(
                        "flex items-center gap-3",
                        "min-h-12 w-max px-5",
                        "leading-[1.36] font-[520]",
                        "max-[385px]:px-3.25",
                        "compact:min-h-11 compact:text-[15px]",
                        "pointed:bg-yellow pointed:text-on-yellow",
                        buttonLookClasses[look],
                      )}
                    >
                      {/* Its label is typed on its own, after the button is drawn. */}
                      <span {...label} className="flex items-center gap-3">
                        {text}
                        <LuArrowUpRight size={16} aria-hidden="true" />
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
            <div
              {...step("image")}
              className={
                isReversed
                  ? "isolate col-start-1 row-start-2 min-w-0 compact:mt-[6cqw]"
                  : "isolate min-w-0 compact:mt-[6cqw]"
              }
            >
              {children}
            </div>
            {props.details}
          </article>
        </div>
        <Rail
          {...step("navigation")}
          className="h-13 px-1 compact:h-11.75 compact:px-1.5 assembling:invisible assembling:animate-reveal"
        >
          <Swatches inkStep={(ink) => step(`ink-${ink}`)} />
          <SheetLink
            {...step("rail-link")}
            href={getPagePath(locale, next ? `/${next}` : "/")}
            className={classNames(
              "flex items-center gap-2",
              "min-h-11 px-3",
              "text-[13px]/[1.4] font-semibold",
              "print:hidden",
              "pointed:bg-yellow pointed:text-on-yellow",
            )}
          >
            {next ? tChapters(`${next}.name`) : t("top")}{" "}
            <LuArrowUpRight size={16} aria-hidden="true" className={next ? "rotate-135" : "-rotate-45"} />
          </SheetLink>
        </Rail>
      </Assembly>
    </section>
  );
}
