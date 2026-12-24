import { InlineScript } from "@/components/InlineScript";
import { themeStorageKey } from "@/config/theme";

// Storage can be blocked, and then the page follows the system.
const script = `try {
  const theme = localStorage.getItem(${JSON.stringify(themeStorageKey)});
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
} catch {}`;

/**
 * Applies the chosen theme before the page is painted, as in the guide of Next.js.
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration#themes
 */
export function ThemeScript() {
  return <InlineScript html={script} />;
}
