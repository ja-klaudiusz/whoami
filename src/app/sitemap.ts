import type { MetadataRoute } from "next";

import { siteUrl } from "@/config/site";
import { homePath } from "@/i18n/paths";
import { routing } from "@/i18n/routing";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return routing.locales.map((locale) => ({ url: new URL(homePath(locale), siteUrl).href }));
}
