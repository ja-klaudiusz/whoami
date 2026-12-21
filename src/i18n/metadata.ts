import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { siteUrl } from "@/config/site";
import { homePath, otherLocale } from "@/i18n/paths";
import { routing, type Locale } from "@/i18n/routing";

const homePages = Object.fromEntries(routing.locales.map((locale) => [locale, homePath(locale)]));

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
