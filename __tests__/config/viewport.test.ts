import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { viewport } from "@/config/viewport";

describe("viewport", () => {
  it("paints the browser in the color of the desk", () => {
    expect(readFileSync("src/app/globals.css", "utf8")).toContain(`--color-desk: ${viewport.themeColor};`);
  });
});
