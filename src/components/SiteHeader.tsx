import classNames from "classnames";
import { getTranslations } from "next-intl/server";
import { LuMenu } from "react-icons/lu";

import { RegisterMark } from "@/components/print/RegisterMark";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { homePath, otherLocale } from "@/i18n/paths";
import type { Locale } from "@/i18n/routing";

type SiteHeaderProps = Readonly<{
  locale: Locale;
}>;

export async function SiteHeader({ locale }: SiteHeaderProps) {
  const t = await getTranslations({ locale });
  const other = otherLocale(locale);
  const otherCode = other.toUpperCase();
  const themeLabels = {
    system: t("Header.theme.system"),
    dark: t("Header.theme.dark"),
    light: t("Header.theme.light"),
  };

  // Plain links: switching language is a full page load, and the hrefs keep the trailing slash of
  // the static export.
  return (
    <header
      className={classNames(
        "sticky top-0 z-10 flex items-center justify-between",
        "h-head border-b border-hairline px-gutter",
        "bg-desk",
        "print:hidden",
      )}
    >
      <a
        href={homePath(locale)}
        className={classNames(
          "flex items-center gap-2.75",
          "font-display text-[26px]/none tracking-[-0.02em]",
          "compact:gap-2 compact:text-[22px]/none",
        )}
      >
        <RegisterMark className="size-5.75 compact:size-4.5" /> {t("Site.brand")}
      </a>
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
        {/* The name starts with the code it shows, so a visitor can say what they see to reach it. */}
        <a
          href={homePath(other)}
          lang={other}
          aria-label={t("Header.language", { code: otherCode })}
          className={classNames(
            "flex items-center justify-center",
            "size-11",
            "font-mono text-[15px]/[1.4] font-medium",
            "[&:hover]:bg-yellow [&:hover]:text-on-yellow",
          )}
        >
          {otherCode}
        </a>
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
