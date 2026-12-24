import type { MetadataRoute } from "next";

import { siteUrl } from "@/config/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    // The PDF of the CV is kept from search engines like its page, which a PDF cannot tell them:
    // https://developers.google.com/search/docs/crawling-indexing/robots/create-robots-txt
    rules: { userAgent: "*", allow: "/", disallow: "/documents/" },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
