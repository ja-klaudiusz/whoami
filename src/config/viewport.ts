import type { Viewport } from "next";

import { deskColors } from "@/config/theme";

/** Browsers on phones paint their bars in the color of the desk. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: deskColors.light },
    { media: "(prefers-color-scheme: dark)", color: deskColors.dark },
  ],
};
