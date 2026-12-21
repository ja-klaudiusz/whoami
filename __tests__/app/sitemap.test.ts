import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { siteUrl } from "@/config/site";

describe("sitemap", () => {
  it("lists the home page of every language by its full address", () => {
    expect(sitemap()).toEqual([{ url: siteUrl.href }, { url: `${siteUrl.href}pl/` }]);
  });
});
