import { describe, expect, it } from "vitest";

import { chapters, getSheetNumber, sheetCount } from "@/config/sheets";

describe("sheets", () => {
  it("numbers the chapters one after another, from the cover to the last sheet", () => {
    expect(chapters.map(getSheetNumber)).toEqual(chapters.map((_, index) => index + 2));
    expect(getSheetNumber(chapters[chapters.length - 1])).toBe(sheetCount);
  });
});
