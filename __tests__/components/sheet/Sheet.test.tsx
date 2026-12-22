import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { freelanceScenario, freelanceStep } from "@/components/freelance/freelanceScenario";
import { Sheet } from "@/components/sheet/Sheet";
import { sheetCount } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { formatSheetNumber } from "@/utils/format";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

const sheet = { chapter: "freelance", scenario: freelanceScenario, step: freelanceStep, children: null } as const;

// A text as a whole, also when it is set in parts.
const wholeText = (text: string) => (_: string, element: Element | null) =>
  element?.textContent === text && ![...element.children].some((child) => child.textContent === text);

const languages = [
  { locale: "en", messages: en, rail: `Sheet 02/${formatSheetNumber(sheetCount)} — Experience` },
  { locale: "pl", messages: pl, rail: `Arkusz 02/${formatSheetNumber(sheetCount)} — Doświadczenie` },
] as const;

describe("Sheet", () => {
  it.each(languages)("tells the story of its chapter in $locale", async ({ locale, messages, rail }) => {
    render(await Sheet({ ...sheet, locale }));
    const { heading, period, role, body, note, tools } = messages.Chapters.freelance;

    const region = screen.getByRole("region", { name: heading });

    expect(within(region).getByRole("heading", { level: 2, name: heading })).toBeTruthy();
    for (const text of [rail, messages.Sheet.author, period, role, body, note, tools]) {
      expect(within(region).getByText(wholeText(text))).toBeTruthy();
    }
  });

  it("shows the illustration of the chapter", async () => {
    render(await Sheet({ ...sheet, locale: "en", children: <svg data-testid="illustration" /> }));

    expect(within(screen.getByRole("article")).getByTestId("illustration")).toBeTruthy();
  });

  it.each(languages)("casts its cursors with their labels in $locale", async ({ locale, messages }) => {
    const { container } = render(await Sheet({ ...sheet, locale }));

    expect(
      [...container.querySelectorAll("[data-pointer] strong")].map((label) => label.getAttribute("data-label")),
    ).toEqual(Object.values(messages.Cursors));
  });

  it.each(languages)("leads back to the top of the page in $locale", async ({ locale, messages }) => {
    render(await Sheet({ ...sheet, locale }));

    expect(screen.getByRole("link", { name: messages.Sheet.top }).getAttribute("href")).toBe("#top");
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await Sheet({ ...sheet, locale }));

    await expectAccessible(container);
  });
});
