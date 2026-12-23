/**
 * What a visitor can choose, in the order the button goes through. The system's theme is the
 * default.
 */
export const themes = ["system", "dark", "light"] as const;

export type Theme = (typeof themes)[number];

/** Where the browser remembers a chosen theme. Nothing is stored for the system's theme. */
export const themeStorageKey = "theme";

/**
 * The color of the desk (`--color-desk`) in each theme, for the browser's bars, which cannot read
 * the styles.
 */
export const deskColors = { light: "#deddd8", dark: "#111110" } as const;

/** Reads a stored value, which could be anything. */
export function parseTheme(value: string | null | undefined): Theme {
  return themes.find((theme) => theme === value) ?? "system";
}
