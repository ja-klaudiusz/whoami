import { containerId } from "@/config/analytics";
import type { ReadingMode } from "@/config/reading";
import type { Theme } from "@/config/theme";
import type { Locale } from "@/i18n/routing";

/**
 * What the visitor chose, which Analytics cannot see by itself. It reports the pages on its own,
 * every sheet and the CV at an address of their own, as well as the links out of the site and the
 * files downloaded: https://support.google.com/analytics/answer/9216061
 */
interface Events {
  theme_change: Readonly<{ theme: Theme }>;
  reading_mode_change: Readonly<{ reading_mode: ReadingMode }>;
  language_change: Readonly<{ language: Locale }>;
  print: Readonly<{ page_path: string }>;
}

declare global {
  /** The queue Google Tag Manager reads its events from. */
  interface Window {
    dataLayer?: object[];
  }
}

/** Whether the visitor agreed on this page. Once loaded, only a reload takes the container away. */
let isMeasuring = false;

/**
 * Reports what the visitor did, once they agreed, and never anything that could name them. The
 * data layer would keep what comes earlier and hand it over once the container loads.
 *
 * The event goes into the data layer as `sendGTMEvent` of Next puts it there, since importing that
 * brings the other embeds of the package into every page:
 * https://nextjs.org/docs/app/guides/third-party-libraries#sending-events
 * https://developers.google.com/tag-platform/tag-manager/datalayer
 */
export function trackEvent<Name extends keyof Events>(name: Name, params: Events[Name]) {
  if (!isMeasuring) return;

  window.dataLayer ??= [];
  window.dataLayer.push({ event: name, ...params });
}

// Printing from the menu of the browser counts as much as the button of the CV.
const reportPrint = () => {
  trackEvent("print", { page_path: location.pathname });
};

/** Starts reporting, once the visitor agrees and the card loads the container. */
export function startMeasuring() {
  if (!containerId || isMeasuring) return;

  isMeasuring = true;
  window.addEventListener("beforeprint", reportPrint);
}

/**
 * The cookie of Analytics may sit on this address or on a domain above it, which the tag chooses:
 * https://developers.google.com/analytics/devguides/collection/ga4/cookies-user-id
 */
function removeAnalyticsCookies() {
  const names = document.cookie
    .split("; ")
    .map((cookie) => cookie.split("=")[0])
    .filter((name) => name.startsWith("_ga"));

  const labels = location.hostname.split(".");
  const domains = labels.map((_, index) => labels.slice(index).join("."));

  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; Path=/`;

    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`;
  }
}

/**
 * Keeps no cookie of Analytics without consent, also once the consent ran out. After a withdrawal
 * a reload unloads the container with everything it listens to.
 */
export function stopMeasuring() {
  removeAnalyticsCookies();

  if (isMeasuring) location.reload();
}
