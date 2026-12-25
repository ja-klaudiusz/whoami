import { useLayoutEffect, useSyncExternalStore } from "react";

import { trackEvent } from "@/analytics/measuring";
import { parseReadingMode, readingStorageKey, reducedMotionQuery, type ReadingMode } from "@/config/reading";

const listeners = new Set<() => void>();

/** The mode chosen on this page, while the storage keeps nothing. */
let pageMode: ReadingMode | undefined;

function readChosenMode() {
  try {
    return parseReadingMode(localStorage.getItem(readingStorageKey)) ?? pageMode;
  } catch {
    // Storage is blocked: the choice lasts as long as the page.
    return pageMode;
  }
}

/** Shows the mode: the styles read it from the document, and the sheets from the hook. */
function applyMode() {
  const systemMode = window.matchMedia(reducedMotionQuery).matches ? "on" : "off";

  document.documentElement.dataset.reading = readChosenMode() ?? systemMode;
  listeners.forEach((listener) => listener());
}

function setReading(isReading: boolean) {
  const mode = isReading ? "on" : "off";

  try {
    localStorage.setItem(readingStorageKey, mode);
  } catch {
    // Storage is blocked or full: the choice lasts as long as the page.
    pageMode = mode;
  }

  applyMode();
  trackEvent("reading_mode_change", { reading_mode: mode });
}

/** Follows the system, the other tabs, and a return to the page, while anything listens. */
function followChanges() {
  const subscription = new AbortController();
  const { signal } = subscription;

  // Another tab chose a mode. Clearing the whole storage reports no key.
  const followOtherTabs = ({ key }: StorageEvent) => {
    if (key === readingStorageKey || key === null) applyMode();
  };

  // The browser went back to this page as it was left, and the choice may have changed on the page
  // after it.
  const followReturn = ({ persisted }: PageTransitionEvent) => {
    if (persisted) applyMode();
  };

  window.matchMedia(reducedMotionQuery).addEventListener("change", applyMode, { signal });
  window.addEventListener("storage", followOtherTabs, { signal });
  window.addEventListener("pageshow", followReturn, { signal });

  return () => subscription.abort();
}

let stopFollowing: (() => void) | undefined;

// Every sheet listens, and the changes are followed once for all of them.
function subscribe(listener: () => void) {
  listeners.add(listener);
  stopFollowing ??= followChanges();

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0) {
      stopFollowing?.();
      stopFollowing = undefined;
    }
  };
}

/** Whether the sheets show finished now, as the document tells it. */
export function isReadingMode() {
  return document.documentElement.dataset.reading === "on";
}

/**
 * Whether the sheets show finished, with no cursors. It follows the reduced motion setting of the
 * system, also when that changes, until the visitor chooses. The static page has no visitor yet,
 * so it says no until the page is hydrated.
 */
export function useIsReadingMode() {
  return useSyncExternalStore(subscribe, isReadingMode, () => false);
}

/** Whether the sheets show finished, and a function that chooses. */
export function useReadingMode() {
  const isReading = useIsReadingMode();

  // The script in the head sets the mode before the page is painted. In development React also
  // clears it once:
  // https://nextjs.org/docs/app/guides/preventing-flash-before-hydration#re-applying-attributes-in-development
  useLayoutEffect(applyMode, []);

  return [isReading, setReading] as const;
}
