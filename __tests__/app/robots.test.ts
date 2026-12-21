import { describe, expect, it } from "vitest";

import robots from "@/app/robots";
import { siteUrl } from "@/config/site";

describe("robots", () => {
  it("lets every search engine in and shows it the sitemap", () => {
    expect(robots()).toEqual({ rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl.href}sitemap.xml` });
  });
});
