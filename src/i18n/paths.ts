import { routing, type Locale } from "@/i18n/routing";

export function homePath(locale: Locale) {
  return locale === routing.defaultLocale ? "/" : `/${locale}/`;
}

export function otherLocale(locale: Locale): Locale {
  return locale === "pl" ? "en" : "pl";
}
