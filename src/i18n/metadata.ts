import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { siteUrl } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { homePath, otherLocale } from "@/i18n/paths";
import { routing, type Locale } from "@/i18n/routing";

const homePages = Object.fromEntries(routing.locales.map((locale) => [locale, homePath(locale)]));
const cvPath = (locale: Locale) => getPathname({ locale, href: "/cv" });
const cvPages = Object.fromEntries(routing.locales.map((locale) => [locale, cvPath(locale)]));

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
      canonical: homePath(locale),
      languages: { ...homePages, "x-default": homePath(routing.defaultLocale) },
    },
    openGraph: {
      type: "profile",
      url: homePath(locale),
      title,
      description,
      locale: socialLocales[locale],
      alternateLocale: socialLocales[otherLocale(locale)],
      // Taken from the page itself after the build, by `scripts/social-images.mts`.
      images: [{ url: `${homePath(locale)}opengraph-image.png`, width: 1200, height: 630, alt: title }],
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
      canonical: cvPath(locale),
      languages: { ...cvPages, "x-default": cvPath(routing.defaultLocale) },
    },
  };
}
