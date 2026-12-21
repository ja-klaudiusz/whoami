import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Sheet } from "@/components/sheet/Sheet";
import { sheetCount } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { formatSheetNumber } from "@/utils/format";
import { expectAccessible } from "@tests/helpers/axe";

const languages = [
  { locale: "en", messages: en, rail: `Sheet 02/${formatSheetNumber(sheetCount)} — Experience` },
  { locale: "pl", messages: pl, rail: `Arkusz 02/${formatSheetNumber(sheetCount)} — Doświadczenie` },
] as const;

describe("Sheet", () => {
  it.each(languages)("tells the story of its chapter in $locale", async ({ locale, messages, rail }) => {
    render(await Sheet({ locale, chapter: "freelance", children: null }));
    const { heading, period, role, body, note, tools } = messages.Chapters.freelance;

    const sheet = screen.getByRole("region", { name: heading });

    expect(within(sheet).getByRole("heading", { level: 2, name: heading })).toBeTruthy();
    for (const text of [rail, messages.Sheet.author, period, role, body, note, tools]) {
      expect(within(sheet).getByText(text)).toBeTruthy();
    }
  });

  it("shows the illustration of the chapter", async () => {
    render(await Sheet({ locale: "en", chapter: "freelance", children: <svg data-testid="illustration" /> }));

    expect(within(screen.getByRole("article")).getByTestId("illustration")).toBeTruthy();
  });

  it.each(languages)("leads back to the top of the page in $locale", async ({ locale, messages }) => {
    render(await Sheet({ locale, chapter: "freelance", children: null }));

    expect(screen.getByRole("link", { name: messages.Sheet.top }).getAttribute("href")).toBe("#top");
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await Sheet({ locale, chapter: "freelance", children: null }));

    await expectAccessible(container);
  });
});
