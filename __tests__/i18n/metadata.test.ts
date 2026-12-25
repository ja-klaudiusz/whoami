import { describe, expect, it } from "vitest";

import { siteUrl } from "@/config/site";
import { getChapterMetadata, getCvMetadata, getHomeMetadata, getNotFoundMetadata } from "@/i18n/metadata";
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

describe("getChapterMetadata", () => {
  it.each([
    { locale: "en", path: "/tridid/", messages: en, social: "en_GB", otherSocial: "pl_PL" },
    { locale: "pl", path: "/pl/tridid/", messages: pl, social: "pl_PL", otherSocial: "en_GB" },
  ] as const)(
    "describes the sheet of a chapter on the $locale page and names its other language",
    async ({ locale, path, messages, social, otherSocial }) => {
      const title = `${messages.Site.name} — ${messages.Chapters.tridid.name}`;
      const description = messages.Chapters.tridid.body;

      expect(await getChapterMetadata(locale, "tridid")).toEqual({
        metadataBase: siteUrl,
        title,
        description,
        alternates: {
          canonical: path,
          languages: { en: "/tridid/", pl: "/pl/tridid/", "x-default": "/tridid/" },
        },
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

describe("getCvMetadata", () => {
  it.each([
    { locale: "en", path: "/cv/", messages: en, social: "en_GB", otherSocial: "pl_PL" },
    { locale: "pl", path: "/pl/cv/", messages: pl, social: "pl_PL", otherSocial: "en_GB" },
  ] as const)(
    "describes the $locale CV and its picture, names its other language, and keeps it from search engines",
    async ({ locale, path, messages, social, otherSocial }) => {
      const title = `${messages.Site.name} — ${messages.Cv.title}`;
      const description = messages.Cv.profile;

      expect(await getCvMetadata(locale)).toEqual({
        metadataBase: siteUrl,
        title,
        description,
        robots: { index: false },
        alternates: { canonical: path, languages: { en: "/cv/", pl: "/pl/cv/", "x-default": "/cv/" } },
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

describe("getNotFoundMetadata", () => {
  it("titles the page of an unknown address in every language", async () => {
    expect(await getNotFoundMetadata()).toEqual({
      title: `${en.Site.name} — ${en.NotFound.title} / ${pl.NotFound.title}`,
    });
  });
});
