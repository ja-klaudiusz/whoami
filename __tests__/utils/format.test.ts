import { describe, expect, it } from "vitest";

import { formatSheetNumber } from "@/utils/format";

describe("formatSheetNumber", () => {
  it.each([
    [1, "01"],
    [9, "09"],
    [11, "11"],
    [120, "120"],
  ])("formats %i as %s", (sheetNumber, expected) => {
    expect(formatSheetNumber(sheetNumber)).toBe(expected);
  });
});
