import { describe, expect, it } from "vitest";

import { parseTheme } from "@/config/theme";

describe("parseTheme", () => {
  it.each(["system", "dark", "light"])("reads %s", (theme) => {
    expect(parseTheme(theme)).toBe(theme);
  });

  it.each([null, undefined, "", "sepia"])("takes the system's theme for %s", (value) => {
    expect(parseTheme(value)).toBe("system");
  });
});
