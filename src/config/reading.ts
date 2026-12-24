/**
 * Whether the sheets show finished, with no cursors. Until the visitor chooses, the mode follows
 * their system: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
 */
export const readingModes = ["on", "off"] as const;

export type ReadingMode = (typeof readingModes)[number];

/** Where the browser remembers the mode the visitor chose. Nothing is stored before they choose. */
export const readingStorageKey = "reading-mode";

/** The system setting the mode follows until the visitor chooses, and that links scroll by. */
export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

/** Reads a stored value, which could be anything: nothing when the visitor has not chosen. */
export function parseReadingMode(value: string | null): ReadingMode | undefined {
  return readingModes.find((mode) => mode === value);
}
