import classNames from "classnames";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { LuArrowUpRight } from "react-icons/lu";

import { CropMarks } from "@/components/print/CropMarks";
import { misregisteredClasses } from "@/components/print/misregistration";
import { labelClasses, storyClasses } from "@/components/sheet/sheetClasses";
import { getPagePath } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/**
 * The sheet of an address that leads nowhere. One page answers every such address and cannot tell
 * its language, so it speaks all of them, each leading back to its cover.
 */
export async function NotFoundPage() {
  const notices = await Promise.all(
    routing.locales.map(async (locale) => ({ locale, t: await getTranslations({ locale, namespace: "NotFound" }) })),
  );

  return (
    <main className="grid min-h-dvh place-items-center py-[5.2vh] compact:py-5">
      <div className="relative w-sheet">
        <CropMarks />
        <article className="@container bg-paper px-[4%] py-[3.4%] compact:p-[4%]">
          <h1
            className={classNames(
              "mb-[3cqw] border-b border-ink pb-[2cqw]",
              "font-display leading-none tracking-[-0.02em]",
              "text-[18cqw]",
              "[--shift:0.012em]",
              misregisteredClasses,
            )}
          >
            404
          </h1>
          <div className="grid grid-cols-2 gap-x-[6%] compact:grid-cols-1 compact:gap-y-[8cqw]">
            {notices.map(({ locale, t }) => (
              <section key={locale} lang={locale}>
                <h2 className={labelClasses}>{t("title")}</h2>
                <p className={classNames("my-[1em]", storyClasses)}>{t("body")}</p>
                <Link
                  href={getPagePath(locale)}
                  className={classNames(
                    "inline-flex items-center gap-2",
                    "border border-ink px-[1.4em] py-[0.8em]",
                    "font-medium",
                    "hover:bg-yellow hover:text-on-yellow",
                    // In forced colors the frame takes the color of the link, as its text does.
                    "forced-colors:border-[LinkText]",
                  )}
                >
                  {t("home")} <LuArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </section>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
