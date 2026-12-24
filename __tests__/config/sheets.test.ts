import { describe, expect, it } from "vitest";

import { chapters, getChapterAt, getNextChapter, getSheetNumber, sheetCount, toChapter } from "@/config/sheets";

describe("sheets", () => {
  it("numbers the chapters one after another, from the cover to the last sheet", () => {
    expect(chapters.map(getSheetNumber)).toEqual(chapters.map((_, index) => index + 2));
    expect(getSheetNumber(chapters[chapters.length - 1])).toBe(sheetCount);
  });

  it("leads from every chapter to the one after it, and from the last to none", () => {
    expect(chapters.map(getNextChapter)).toEqual([...chapters.slice(1), undefined]);
  });

  it("knows a chapter by the name in its address, and no other name", () => {
    expect(chapters.map(toChapter)).toEqual(chapters);
    expect(() => toChapter("cv")).toThrow("There is no chapter named cv.");
  });
});

describe("getChapterAt", () => {
  it("finds the chapter of a sheet address in either language", () => {
    expect(getChapterAt("/tridid/")).toBe("tridid");
    expect(getChapterAt("/pl/nowy-styl/")).toBe("nowy-styl");
    expect(getChapterAt("/pl/education")).toBe("education");
  });

  it("finds none on the home page", () => {
    expect(getChapterAt("/")).toBeUndefined();
    expect(getChapterAt("/pl/")).toBeUndefined();
  });
});
