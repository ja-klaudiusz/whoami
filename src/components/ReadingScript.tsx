import { readingStorageKey, reducedMotionQuery } from "@/config/reading";

// Storage can be blocked, and then the page follows the system. The block keeps `mode` out of the
// global scope, which every classic script on the page shares.
const script = `{
  let mode;
  try {
    mode = localStorage.getItem(${JSON.stringify(readingStorageKey)});
  } catch {}
  if (mode !== "on" && mode !== "off") mode = matchMedia(${JSON.stringify(reducedMotionQuery)}).matches ? "on" : "off";
  document.documentElement.dataset.reading = mode;
}`;

/**
 * Sets the reading mode before the page is painted, as the theme is set. The sheets start from it,
 * and the styles hide a sheet until its scripts are ready only where it is set, so without scripts
 * the sheets show.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration#themes
 */
export function ReadingScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
