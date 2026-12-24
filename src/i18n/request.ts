import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing, type Locale } from "@/i18n/routing";

const catalogs = {
  en: () => import("@/messages/en.json"),
  pl: () => import("@/messages/pl.json"),
} satisfies Record<Locale, () => Promise<{ default: object }>>;

// The routes have no locale segment, so every call names its language, e.g.
// `getTranslations({ locale })`. A call that does not would render a page in the wrong language, so
// it fails the build instead.
export default getRequestConfig(async ({ locale }) => {
  if (!hasLocale(routing.locales, locale))
    throw new Error(`A translation was asked for without a known locale: ${locale}.`);

  return {
    locale,
    messages: (await catalogs[locale]()).default,
  };
});
