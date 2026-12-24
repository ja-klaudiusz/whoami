import { describe, expect, it } from "vitest";

import { otherLocale } from "@/i18n/routing";

describe("otherLocale", () => {
  it("switches between English and Polish", () => {
    expect(otherLocale("en")).toBe("pl");
    expect(otherLocale("pl")).toBe("en");
  });
});
