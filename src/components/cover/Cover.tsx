import classNames from "classnames";
import { getTranslations } from "next-intl/server";
import { LuArrowUpRight } from "react-icons/lu";

import { Assembly } from "@/assembly";
import { CoverName } from "@/components/cover/CoverName";
import { coverScenario, coverStep } from "@/components/cover/coverScenario";
import { ProfileTicket } from "@/components/cover/ProfileTicket";
import { SheetLink } from "@/components/navigation/SheetLink";
import { CropMarks } from "@/components/print/CropMarks";
import { ProofTarget } from "@/components/print/ProofTarget";
import { Rail } from "@/components/print/Rail";
import { RegisterMark } from "@/components/print/RegisterMark";
import { Swatches } from "@/components/print/Swatches";
import { chapters, coverSheetNumber, sheetCount, type Chapter } from "@/config/sheets";
import { getPagePath } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatSheetNumber } from "@/utils/format";

const railClasses = "h-[clamp(36px,5vh,52px)] px-1 compact:px-3 wide-short:h-8";

const actionClasses = classNames(
  "inline-flex items-center justify-center gap-3",
  "min-h-[clamp(48px,4.7cqw,58px)] border border-ink px-[1.65em]",
  "font-medium tracking-[-0.034em]",
  "text-fluid [--fluid-text:clamp(14px,1.4cqw,17px)]",
  "touch-manipulation",
  "active:translate-y-px",
  "compact:min-h-[clamp(44px,13cqw,54px)] compact:gap-2.5 compact:px-[5cqw]",
  "compact:[--fluid-text:clamp(13px,4cqw,17px)]",
  "narrow:gap-1.5 narrow:px-[3.5cqw]",
  "pointed:bg-yellow pointed:text-on-yellow",
  // In forced colors the frame takes the color of the link, as its text does.
  "forced-colors:border-[LinkText]",
);

/** The experience starts with the first sheet; the projects with the first of one's products. */
const firstChapter = chapters[0];
const projectsChapter: Chapter = "tridid";

type CoverProps = Readonly<{
  locale: Locale;
}>;

export async function Cover({ locale }: CoverProps) {
  const t = await getTranslations({ locale });
  const firstSheet = formatSheetNumber(coverSheetNumber);
  const tCursors = await getTranslations({ locale, namespace: "Cursors" });

  return (
    <Assembly
      scenario={coverScenario}
      cursorLabel={(role) => tCursors(role)}
      className="flex min-h-[calc(100svh-var(--spacing-head))] flex-col overflow-clip print:min-h-0"
    >
      <main className="relative m-auto w-sheet">
        <Rail className={classNames(railClasses, "compact:h-[clamp(30px,5svh,43px)] compact-short:h-7.25")}>
          <RegisterMark className="size-5 compact:size-4.5" />
          <span className="text-ink/77 print:text-ink">
            {t("Cover.sheet", { number: firstSheet, total: formatSheetNumber(sheetCount), name: t("Cover.name") })}
          </span>
        </Rail>
        <div className="relative">
          <CropMarks />
          <article
            {...coverStep("paper")}
            className={classNames(
              "@container grid grid-cols-[1.55fr_1fr] gap-[6.5%]",
              "px-[4%] py-[3.4%]",
              // Only the paper itself fades in, under the name that shows from the start. In print
              // it is always there, as the rest of the finished sheet.
              "bg-paper/(--paper-opacity) [--paper-opacity:100%] print:[--paper-opacity:100%]!",
              "compact:block compact:p-[4%]",
              "wide-short:py-[2.6%]",
              "assembling:invisible assembling:animate-reveal",
            )}
          >
            <div className="flex min-w-0 flex-col justify-between">
              <div
                {...coverStep("rule")}
                className={classNames(
                  "border-b border-ink pb-[1cqw]",
                  "font-mono leading-[1.4] font-medium tracking-wide uppercase",
                  "text-fluid [--fluid-text:clamp(13px,1.3cqw,17px)]",
                  "compact:pb-[2.8cqw] compact:[--fluid-text:clamp(12px,3.75cqw,16px)]",
                )}
              >
                <span {...coverStep("role")} className="inline-block">
                  {t("Site.role")}
                </span>
              </div>
              <CoverName name={t("Site.name")} />
              <p
                {...coverStep("bio")}
                className={classNames(
                  "max-w-[48ch]",
                  "leading-[1.35] tracking-[-0.3px]",
                  "text-fluid [--fluid-text:clamp(17px,1.86cqw,24px)]",
                  "compact:[--fluid-text:clamp(16px,5.48cqw,21px)]",
                  "compact-short:[--fluid-text:16px]",
                )}
              >
                {t("Site.bio")}
              </p>
              <div
                className={classNames(
                  "flex gap-3",
                  "mt-[2.4cqw]",
                  "print:hidden",
                  "compact:my-[6cqw] compact:gap-2.5",
                  "compact-short:my-[4cqw]",
                )}
              >
                <SheetLink
                  href={getPagePath(locale, `/${firstChapter}`)}
                  {...coverStep("experience")}
                  className={classNames(actionClasses, "bg-ink text-paper")}
                >
                  {t("Cover.experience")} <LuArrowUpRight size={16} aria-hidden="true" />
                </SheetLink>
                <SheetLink
                  href={getPagePath(locale, `/${projectsChapter}`)}
                  {...coverStep("projects")}
                  className={actionClasses}
                >
                  {t("Cover.projects")} <LuArrowUpRight size={16} aria-hidden="true" />
                </SheetLink>
              </div>
            </div>
            <div className="flex min-w-0 flex-col justify-between">
              <ProofTarget
                {...coverStep("proof")}
                className="mt-auto mb-[2.7cqw] max-h-[24cqw] w-full compact:hidden"
              />
              <ProfileTicket locale={locale} />
            </div>
          </article>
        </div>
        <Rail className={classNames(railClasses, "compact:h-7.75 compact-short:h-7.25")}>
          <Swatches />
          <span className="text-ink/77 print:text-ink">{t("Cover.proof", { number: firstSheet })}</span>
        </Rail>
      </main>
    </Assembly>
  );
}
