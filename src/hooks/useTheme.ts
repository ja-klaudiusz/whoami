import { useLayoutEffect, useSyncExternalStore } from "react";

import { trackEvent } from "@/analytics/measuring";
import { deskColors, parseTheme, themeStorageKey, type Theme } from "@/config/theme";

const listeners = new Set<() => void>();

const readTheme = () => parseTheme(document.documentElement.dataset.theme);

/**
 * Shows the theme: the styles read it from the document, and the browser's bars from the meta
 * tags.
 */
function applyTheme(theme: Theme) {
  if (theme === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;

  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    const systemTheme = meta.media.includes("dark") ? "dark" : "light";

    meta.content = deskColors[theme === "system" ? systemTheme : theme];
  });
  listeners.forEach((listener) => listener());
}

function readStoredTheme() {
  try {
    return parseTheme(localStorage.getItem(themeStorageKey));
  } catch {
    // Storage is blocked: the choice lasts as long as the page.
    return readTheme();
  }
}

function setTheme(theme: Theme) {
  applyTheme(theme);
  trackEvent("theme_change", { theme });

  try {
    if (theme === "system") localStorage.removeItem(themeStorageKey);
    else localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Storage is blocked or full: the choice lasts as long as the page.
  }
}

function subscribe(listener: () => void) {
  const subscription = new AbortController();
  const { signal } = subscription;

  listeners.add(listener);

  // Another tab chose a theme. Clearing the whole storage reports no key.
  const followOtherTabs = ({ key }: StorageEvent) => {
    if (key === themeStorageKey || key === null) applyTheme(readStoredTheme());
  };

  // The browser went back to this page as it was left, and the choice may have changed on the page
  // after it.
  const followReturn = ({ persisted }: PageTransitionEvent) => {
    if (persisted) applyTheme(readStoredTheme());
  };

  window.addEventListener("storage", followOtherTabs, { signal });
  window.addEventListener("pageshow", followReturn, { signal });

  return () => {
    listeners.delete(listener);
    subscription.abort();
  };
}

/** The theme the visitor chose, and a function that chooses another. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "system" as const);

  // The script in the head sets the theme before the meta tags exist. In development React also
  // clears it once:
  // https://nextjs.org/docs/app/guides/preventing-flash-before-hydration#re-applying-attributes-in-development
  useLayoutEffect(() => applyTheme(readStoredTheme()), []);

  return [theme, setTheme] as const;
}
