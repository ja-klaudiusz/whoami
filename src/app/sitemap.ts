import type { MetadataRoute } from "next";

import { chapters } from "@/config/sheets";
import { siteUrl } from "@/config/site";
import { getPagePath } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [undefined, ...chapters.map((chapter) => `/${chapter}`)];

  return routing.locales.flatMap((locale) =>
    pages.map((href) => ({ url: new URL(getPagePath(locale, href), siteUrl).href })),
  );
}
