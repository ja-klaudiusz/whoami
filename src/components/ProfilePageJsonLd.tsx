import { getTranslations } from "next-intl/server";
import type { ProfilePage, WithContext } from "schema-dts";

import { siteUrl } from "@/config/site";
import { getPagePath } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const links = ["github", "linkedin"] as const;
const topics = ["react", "typescript", "next", "accessibility"] as const;

type ProfilePageJsonLdProps = Readonly<{
  locale: Locale;
  /** The path of the page within its language, the home page by default. */
  href?: string;
}>;

/**
 * Tells search engines whose page this is, as in the JSON-LD guide of Next.js. Visitors do not see
 * it.
 */
export async function ProfilePageJsonLd({ locale, href }: ProfilePageJsonLdProps) {
  const t = await getTranslations({ locale });
  const jsonLd: WithContext<ProfilePage> = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: new URL(getPagePath(locale, href), siteUrl).href,
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      name: t("Site.name"),
      jobTitle: t("Site.role"),
      sameAs: links.map((link) => t(`ProfilePage.links.${link}`)),
      knowsAbout: topics.map((topic) => t(`ProfilePage.topics.${topic}`)),
    },
  };

  return (
    <script
      type="application/ld+json"
      // `<` is replaced, so that no text can close the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
