import type { Viewport } from "next";

/** Browsers on phones paint their bars in the color of the desk (`--color-desk`), which a meta tag cannot read. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#deddd8" },
    { media: "(prefers-color-scheme: dark)", color: "#111110" },
  ],
};
