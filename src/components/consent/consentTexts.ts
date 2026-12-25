import { getTranslations } from "next-intl/server";

import type { ConsentTexts } from "@/components/consent/ConsentCard";
import { consentDays } from "@/config/analytics";
import type { Locale } from "@/i18n/routing";

/** The words of the consent card in the language of the page, with the days the choice counts. */
export async function getConsentTexts(locale: Locale): Promise<ConsentTexts> {
  const t = await getTranslations({ locale, namespace: "Consent" });

  return {
    title: t("title"),
    body: t("body"),
    accept: t("accept"),
    decline: t("decline"),
    details: t("details"),
    info: t("info", { days: consentDays }),
    google: t("google"),
    googleLink: t("googleLink"),
    withdraw: t("withdraw"),
    keep: t("keep"),
    on: t("on"),
    off: t("off"),
  };
}
