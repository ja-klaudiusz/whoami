import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { siteUrl } from "@/config/site";
import { getPagePath } from "@/i18n/navigation";
import { otherLocale, routing, type Locale } from "@/i18n/routing";

/** The address of the page in every language, and the one for visitors whose language is neither. */
function getLanguagePaths(href?: string) {
  const paths = Object.fromEntries(routing.locales.map((locale) => [locale, getPagePath(locale, href)]));
  return { ...paths, "x-default": getPagePath(routing.defaultLocale, href) };
}

/** Social networks name a language together with its country. */
const socialLocales = { en: "en_GB", pl: "pl_PL" } satisfies Record<Locale, string>;

export async function getHomeMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Site" });
  const title = `${t("name")} — ${t("role")}`;
  const description = t("bio");

  return {
    metadataBase: siteUrl,
    title,
    description,
    alternates: {
      canonical: getPagePath(locale),
      languages: getLanguagePaths(),
    },
    openGraph: {
      type: "profile",
      url: getPagePath(locale),
      title,
      description,
      locale: socialLocales[locale],
      alternateLocale: socialLocales[otherLocale(locale)],
      // Taken from the page itself after the build, by `scripts/social-images.mts`.
      images: [{ url: `${getPagePath(locale)}opengraph-image.png`, width: 1200, height: 630, alt: title }],
    },
  };
}

export async function getCvMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale });

  return {
    metadataBase: siteUrl,
    title: `${t("Site.name")} — ${t("Cv.title")}`,
    // Kept from search engines until the CV is written. Without Open Graph data, it has no picture to share either.
    robots: { index: false },
    alternates: {
      canonical: getPagePath(locale, "/cv"),
      languages: getLanguagePaths("/cv"),
    },
  };
}
