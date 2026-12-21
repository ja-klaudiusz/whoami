import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { viewport } from "@/config/viewport";

describe("viewport", () => {
  it("paints the browser in the color of the desk in both themes", () => {
    const styles = readFileSync("src/app/globals.css", "utf8");
    const [light, dark] = [...styles.matchAll(/--color-desk: (#\w+);/g)].map(([, color]) => color);

    expect(viewport.themeColor).toEqual([
      { media: "(prefers-color-scheme: light)", color: light },
      { media: "(prefers-color-scheme: dark)", color: dark },
    ]);
  });
});
