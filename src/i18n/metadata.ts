import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/routing";

export async function getRootMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale });

  return {
    title: `${t("Site.name")} — ${t("Metadata.role")}`,
    description: t("Metadata.bio"),
  };
}
