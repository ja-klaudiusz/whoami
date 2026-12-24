import { chapters } from "@/config/sheets";
import { routing, type Locale } from "@/i18n/routing";
import { withTrailingSlash } from "@/utils/path";

/**
 * Returns a localized page path with a trailing slash, consistent with
 * the static export. Defaults to the locale's home page.
 *
 * Prefixes the path the way next-intl's `localePrefix: "as-needed"` does: no prefix for the default
 * locale, `/${locale}` for the others.
 * https://next-intl.dev/docs/routing/configuration#locale-prefix-as-needed
 * `getPathname` from `createNavigation` would do the same, but it brings next-intl's client Link
 * into the scripts of every page, though the pages link with next/link.
 */
export function getPagePath(locale: Locale, href = "/") {
  if (locale === routing.defaultLocale) return withTrailingSlash(href);

  return withTrailingSlash(href === "/" ? `/${locale}` : `/${locale}${href}`);
}

/** The address of the cover and of every sheet, in their order on the page. */
export function getSheetPaths(locale: Locale) {
  return [getPagePath(locale), ...chapters.map((chapter) => getPagePath(locale, `/${chapter}`))];
}
