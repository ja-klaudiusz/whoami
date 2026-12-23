import { describe, expect, it } from "vitest";

import { getPagePath, getSheetPaths } from "@/i18n/navigation";

describe("getPagePath", () => {
  it("serves English from the root and Polish under its prefix", () => {
    expect(getPagePath("en")).toBe("/");
    expect(getPagePath("pl")).toBe("/pl/");
  });

  it("ends the path of every other page with a slash, like the routes of the export", () => {
    expect(getPagePath("en", "/cv")).toBe("/cv/");
    expect(getPagePath("pl", "/cv")).toBe("/pl/cv/");
    expect(getPagePath("pl", "/cv/")).toBe("/pl/cv/");
  });
});

describe("getSheetPaths", () => {
  it("lists the cover and then every sheet, in the language of the page", () => {
    expect(getSheetPaths("pl").slice(0, 3)).toEqual(["/pl/", "/pl/freelance/", "/pl/nowy-styl/"]);
    expect(getSheetPaths("en").at(-1)).toBe("/education/");
    expect(getSheetPaths("en")).toHaveLength(10);
  });
});
