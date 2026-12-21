import { describe, expect, it } from "vitest";

import { siteUrl } from "@/config/site";
import { getHomeMetadata } from "@/i18n/metadata";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

describe("getHomeMetadata", () => {
  it.each([
    { locale: "en", path: "/", messages: en, social: "en_GB", otherSocial: "pl_PL" },
    { locale: "pl", path: "/pl/", messages: pl, social: "pl_PL", otherSocial: "en_GB" },
  ] as const)(
    "describes the $locale page and names its other language",
    async ({ locale, path, messages, social, otherSocial }) => {
      const title = `${messages.Site.name} — ${messages.Site.role}`;
      const description = messages.Site.bio;

      expect(await getHomeMetadata(locale)).toEqual({
        metadataBase: siteUrl,
        title,
        description,
        alternates: { canonical: path, languages: { en: "/", pl: "/pl/", "x-default": "/" } },
        openGraph: {
          type: "profile",
          url: path,
          title,
          description,
          locale: social,
          alternateLocale: otherSocial,
          images: [{ url: `${path}opengraph-image.png`, width: 1200, height: 630, alt: title }],
        },
      });
    },
  );
});
