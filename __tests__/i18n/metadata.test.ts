import { createTranslator } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import { getRootMetadata } from "@/i18n/metadata";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("next-intl/server", () => ({
  getTranslations: async ({ locale }: { locale: "en" | "pl" }) =>
    createTranslator({ locale, messages: locale === "pl" ? pl : en }),
}));

describe("getRootMetadata", () => {
  it("builds the English title and description", async () => {
    expect(await getRootMetadata("en")).toEqual({
      title: "Klaudiusz Marszałek — Senior software engineer",
      description: en.Metadata.bio,
    });
  });

  it("builds the Polish title and description", async () => {
    expect(await getRootMetadata("pl")).toEqual({
      title: "Klaudiusz Marszałek — Starszy inżynier oprogramowania",
      description: pl.Metadata.bio,
    });
  });
});
