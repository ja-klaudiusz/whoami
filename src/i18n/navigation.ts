import { createNavigation } from "next-intl/navigation";

import { chapters } from "@/config/sheets";
import { routing, type Locale } from "@/i18n/routing";

const { getPathname } = createNavigation(routing);

/**
 * Returns a localized page path with a trailing slash, consistent with
 * the static export. Defaults to the locale's home page.
 *
 * Used with next/link because next-intl's Link forces a locale prefix
 * when the locale prop is provided, including for the default locale.
 * https://next-intl.dev/docs/routing/navigation
 */
export function getPagePath(locale: Locale, href = "/") {
  const pathname = getPathname({ locale, href });

  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

/** The address of the cover and of every sheet, in their order on the page. */
export function getSheetPaths(locale: Locale) {
  return [getPagePath(locale), ...chapters.map((chapter) => getPagePath(locale, `/${chapter}`))];
}
