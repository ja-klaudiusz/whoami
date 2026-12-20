import { describe, expect, it } from "vitest";

import { homePath, otherLocale } from "@/i18n/paths";

describe("homePath", () => {
  it("serves English from the root and Polish under its prefix", () => {
    expect(homePath("en")).toBe("/");
    expect(homePath("pl")).toBe("/pl/");
  });
});

describe("otherLocale", () => {
  it("switches between English and Polish", () => {
    expect(otherLocale("en")).toBe("pl");
    expect(otherLocale("pl")).toBe("en");
  });
});
