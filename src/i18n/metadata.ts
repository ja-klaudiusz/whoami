import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type { Chapter } from "@/config/sheets";
import { siteUrl } from "@/config/site";
import { getPagePath } from "@/i18n/navigation";
import { otherLocale, routing, type Locale } from "@/i18n/routing";

/** The address of the page in every language, and the one for a visitor of neither language. */
function getLanguagePaths(href?: string) {
  const paths = Object.fromEntries(routing.locales.map((locale) => [locale, getPagePath(locale, href)]));

  return { ...paths, "x-default": getPagePath(routing.defaultLocale, href) };
}

/** Social networks name a language together with its country. */
const socialLocales = { en: "en_GB", pl: "pl_PL" } satisfies Record<Locale, string>;

/** How search engines and social networks describe a page of the site, in its language. */
function describePage(locale: Locale, href: string | undefined, title: string, description: string): Metadata {
  const path = getPagePath(locale, href);

  return {
    metadataBase: siteUrl,
    title,
    description,
    alternates: {
      canonical: path,
      languages: getLanguagePaths(href),
    },
    openGraph: {
      type: "profile",
      url: path,
      title,
      description,
      locale: socialLocales[locale],
      alternateLocale: socialLocales[otherLocale(locale)],
      // Taken from the page itself after the build, by `scripts/social-images.mts`.
      images: [{ url: `${path}opengraph-image.png`, width: 1200, height: 630, alt: title }],
    },
  };
}

export async function getHomeMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Site" });

  return describePage(locale, undefined, `${t("name")} — ${t("role")}`, t("bio"));
}

export async function getChapterMetadata(locale: Locale, chapter: Chapter): Promise<Metadata> {
  const t = await getTranslations({ locale });

  return describePage(
    locale,
    `/${chapter}`,
    `${t("Site.name")} — ${t(`Chapters.${chapter}.name`)}`,
    t(`Chapters.${chapter}.body`),
  );
}

export async function getCvMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale });

  return {
    ...describePage(locale, "/cv", `${t("Site.name")} — ${t("Cv.title")}`, t("Cv.profile")),
    // The CV is for those it is sent to, so it is kept from search engines, yet still shows its
    // picture where its link is shared.
    robots: { index: false },
  };
}

/**
 * The page of an unknown address cannot tell its language, so its title speaks every one. Next.js
 * keeps it from search engines itself.
 */
export async function getNotFoundMetadata(): Promise<Metadata> {
  const site = await getTranslations({ locale: routing.defaultLocale, namespace: "Site" });

  const titles = await Promise.all(
    routing.locales.map(async (locale) => {
      const t = await getTranslations({ locale, namespace: "NotFound" });

      return t("title");
    }),
  );

  return { title: `${site("name")} — ${titles.join(" / ")}` };
}
