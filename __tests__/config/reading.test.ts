import { describe, expect, it } from "vitest";

import { parseReadingMode } from "@/config/reading";

describe("parseReadingMode", () => {
  it.each(["on", "off"])("reads %s", (mode) => {
    expect(parseReadingMode(mode)).toBe(mode);
  });

  it.each([null, "", "On", "maybe"])("finds no choice in %s", (value) => {
    expect(parseReadingMode(value)).toBeUndefined();
  });
});
