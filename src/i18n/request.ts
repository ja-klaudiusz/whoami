import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing, type Locale } from "@/i18n/routing";

const catalogs = {
  en: () => import("@/messages/en.json"),
  pl: () => import("@/messages/pl.json"),
} satisfies Record<Locale, () => Promise<{ default: object }>>;

// Every route knows its language and passes it explicitly, e.g. `getTranslations({ locale })`.
export default getRequestConfig(async ({ locale: requested }) => {
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: (await catalogs[locale]()).default,
  };
});
