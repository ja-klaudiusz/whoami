import classNames from "classnames";
import { getTranslations } from "next-intl/server";
import { LuMenu } from "react-icons/lu";

import { EditionLine } from "@/components/EditionLine";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { SheetLink } from "@/components/navigation/SheetLink";
import { RegisterMark } from "@/components/print/RegisterMark";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { chapters, getSheetNumber, sheetCount, type Chapter } from "@/config/sheets";
import { getPagePath } from "@/i18n/navigation";
import { otherLocale, type Locale } from "@/i18n/routing";
import { formatSheetNumber } from "@/utils/format";

type SiteHeaderProps = Readonly<{
  locale: Locale;
  /**
   * The path of the page that the language switch leads to in the other language, the home page by
   * default. A sheet open in the address leads to the same sheet.
   */
  href?: string;
}>;

export async function SiteHeader({ locale, href }: SiteHeaderProps) {
  const t = await getTranslations({ locale });
  const other = otherLocale(locale);
  const total = formatSheetNumber(sheetCount);

  const headerByChapter = Object.fromEntries(
    chapters.map((chapter) => [
      chapter,
      {
        href: getPagePath(other, `/${chapter}`),
        line: t("Header.sheet", {
          number: formatSheetNumber(getSheetNumber(chapter)),
          total,
          name: t(`Chapters.${chapter}.name`),
        }),
      },
    ]),
  ) as Record<Chapter, { href: string; line: string }>;

  const themeLabels = {
    system: t("Header.theme.system"),
    dark: t("Header.theme.dark"),
    light: t("Header.theme.light"),
  };

  return (
    <header
      className={classNames(
        "sticky top-0 z-10 flex items-center justify-between",
        "h-head border-b border-hairline px-gutter",
        "bg-desk",
        "print:hidden",
      )}
    >
      <SheetLink
        href={getPagePath(locale)}
        className={classNames(
          "flex items-center gap-2.75",
          "font-display text-[26px]/none tracking-[-0.02em]",
          "compact:gap-2 compact:text-[22px]/none",
        )}
      >
        <RegisterMark className="size-5.75 compact:size-4.5" /> {t("Site.brand")}
      </SheetLink>
      <EditionLine edition={t("Header.edition")} headerByChapter={headerByChapter} />
      <div className="flex items-center gap-4 compact:gap-1">
        <ThemeSwitch labels={themeLabels} />
        <LanguageSwitch
          locale={other}
          label={t("Header.language", { code: other.toUpperCase() })}
          href={getPagePath(other, href)}
          headerByChapter={headerByChapter}
        />
        <button
          type="button"
          aria-label={t("Header.menu")}
          className="size-11 border border-ink hover:bg-yellow hover:text-on-yellow compact:size-10"
        >
          <LuMenu size={21} aria-hidden="true" />
        </button>
      </div>
      <ReadingProgress />
    </header>
  );
}
