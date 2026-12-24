import classNames from "classnames";
import { getTranslations } from "next-intl/server";

import { ChaptersMenu } from "@/components/ChaptersMenu";
import { EditionLine } from "@/components/EditionLine";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { SheetLink } from "@/components/navigation/SheetLink";
import { RegisterMark } from "@/components/print/RegisterMark";
import { ReadingProgress } from "@/components/ReadingProgress";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { chapterKinds, chapters, coverSheetNumber, getSheetNumber, sheetCount } from "@/config/sheets";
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
  const homePath = getPagePath(locale);
  const total = formatSheetNumber(sheetCount);

  const chapterEntries = chapters.map((chapter) => {
    const number = formatSheetNumber(getSheetNumber(chapter));
    const name = t(`Chapters.${chapter}.name`);

    return {
      chapter,
      href: getPagePath(locale, `/${chapter}`),
      languageHref: getPagePath(other, `/${chapter}`),
      number,
      name,
      line: t("Header.sheet", { number, total, name }),
    };
  });

  const chapterGroups = Array.from(
    Map.groupBy(chapterEntries, ({ chapter }) => chapterKinds[chapter]),
    ([kind, entries]) => ({ label: t(`Header.groups.${kind}`), entries }),
  );

  const coverEntry = { href: homePath, number: formatSheetNumber(coverSheetNumber), name: t("Header.profile") };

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
        href={homePath}
        className={classNames(
          "flex items-center gap-2.75",
          "font-display text-[26px]/none tracking-[-0.02em]",
          "compact:gap-2 compact:text-[22px]/none",
        )}
      >
        <RegisterMark className="size-5.75 compact:size-4.5" /> {t("Site.brand")}
      </SheetLink>
      <EditionLine edition={t("Header.edition")} chapterEntries={chapterEntries} />
      <div className="flex items-center gap-4 compact:gap-1">
        <ThemeSwitch labels={themeLabels} />
        <LanguageSwitch
          locale={other}
          label={t("Header.language", { code: other.toUpperCase() })}
          href={getPagePath(other, href)}
          chapterEntries={chapterEntries}
        />
        <ChaptersMenu
          label={t("Header.menu")}
          closeLabel={t("Header.close")}
          reading={{ label: t("Header.reading.label"), on: t("Header.reading.on"), off: t("Header.reading.off") }}
          cover={coverEntry}
          groups={chapterGroups}
        />
      </div>
      <ReadingProgress />
    </header>
  );
}
