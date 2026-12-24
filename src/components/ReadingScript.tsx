import { InlineScript } from "@/components/InlineScript";
import { readingStorageKey, reducedMotionQuery } from "@/config/reading";
import { getPagePath } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// The addresses of the cover, in every language.
const coverPaths = routing.locales.map((locale) => getPagePath(locale));

// Storage can be blocked, and then the page follows the system. The block keeps `mode` out of the
// global scope, which every classic script on the page shares.
const script = `{
  let mode;
  try {
    mode = localStorage.getItem(${JSON.stringify(readingStorageKey)});
  } catch {}
  if (mode !== "on" && mode !== "off") mode = matchMedia(${JSON.stringify(reducedMotionQuery)}).matches ? "on" : "off";
  document.documentElement.dataset.reading = mode;
  if (${JSON.stringify(coverPaths)}.includes(location.pathname)) document.documentElement.dataset.atCover = "";
}`;

/**
 * Sets the reading mode before the page is painted, as the theme is set. The sheets start from it,
 * and the styles hide a sheet until its scripts are ready only where it is set, so without scripts
 * the sheets show. It also marks an address of the cover, the only one where a part of the cover
 * shows before its scripts: elsewhere the page has yet to scroll to the sheet of the address.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration#themes
 */
export function ReadingScript() {
  return <InlineScript html={script} />;
}
