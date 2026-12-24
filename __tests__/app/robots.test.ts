import { describe, expect, it } from "vitest";

import robots from "@/app/robots";
import { siteUrl } from "@/config/site";

describe("robots", () => {
  it("lets every search engine in, except to the documents, and shows it the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/documents/" },
      sitemap: `${siteUrl.href}sitemap.xml`,
    });
  });
});
