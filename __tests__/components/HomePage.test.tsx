import { render, screen } from "@testing-library/react";
import { createTranslator } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import { HomePage } from "@/components/HomePage";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("next-intl/server", () => ({
  getTranslations: async ({ locale, namespace }: { locale: "en" | "pl"; namespace: "Site" }) =>
    createTranslator({ locale, messages: locale === "pl" ? pl : en, namespace }),
}));

describe("HomePage", () => {
  it.each(["en", "pl"] as const)("shows the name as the main heading in %s", async (locale) => {
    render(await HomePage({ locale }));

    const heading = screen.getByRole("heading", { level: 1, name: "Klaudiusz Marszałek" });

    expect(screen.getByRole("main").contains(heading)).toBe(true);
  });
});
