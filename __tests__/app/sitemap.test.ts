import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { chapters } from "@/config/sheets";
import { siteUrl } from "@/config/site";

describe("sitemap", () => {
  it("lists the home page and every sheet of each language by its full address", () => {
    const pages = ["", ...chapters.map((chapter) => `${chapter}/`)];

    expect(sitemap()).toEqual(
      ["", "pl/"].flatMap((language) => pages.map((page) => ({ url: `${siteUrl.href}${language}${page}` }))),
    );
    expect(sitemap()).toContainEqual({ url: `${siteUrl.href}pl/tridid/` });
  });
});
