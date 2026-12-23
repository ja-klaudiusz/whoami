import classNames from "classnames";
import { getTranslations } from "next-intl/server";
import { LuMenu } from "react-icons/lu";

import { LanguageSwitch } from "@/components/LanguageSwitch";
import { SheetLink } from "@/components/navigation/SheetLink";
import { RegisterMark } from "@/components/print/RegisterMark";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { chapters, type Chapter } from "@/config/sheets";
import { getPagePath } from "@/i18n/navigation";
import { otherLocale, type Locale } from "@/i18n/routing";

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
  const chapterHrefs = Object.fromEntries(
    chapters.map((chapter) => [chapter, getPagePath(other, `/${chapter}`)]),
  ) as Record<Chapter, string>;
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
      <span
        className={classNames(
          "absolute left-1/2 -translate-x-1/2",
          "font-mono text-[12px]/[1.4] font-medium tracking-[0.04em] uppercase",
          "compact:hidden",
        )}
      >
        {t("Header.edition")}
      </span>
      <div className="flex items-center gap-4 compact:gap-1">
        <ThemeSwitch labels={themeLabels} />
        <LanguageSwitch
          locale={other}
          label={t("Header.language", { code: other.toUpperCase() })}
          href={getPagePath(other, href)}
          chapterHrefs={chapterHrefs}
        />
        <button
          type="button"
          aria-label={t("Header.menu")}
          className="size-11 border border-ink hover:bg-yellow hover:text-on-yellow compact:size-10"
        >
          <LuMenu size={21} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
