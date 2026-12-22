import { cleanup, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { freelanceScenario, freelanceStep } from "@/components/freelance/freelanceScenario";
import { nowyStylScenario, nowyStylStep } from "@/components/nowy-styl/nowyStylScenario";
import { Sheet } from "@/components/sheet/Sheet";
import { worldlineScenario, worldlineStep } from "@/components/worldline/worldlineScenario";
import { sheetCount } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { formatSheetNumber } from "@/utils/format";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

const sheet = {
  chapter: "freelance",
  scenario: freelanceScenario,
  step: freelanceStep,
  titleSize: "medium",
  children: null,
} as const;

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

  it("sets each tool and each slash before it apart, and keeps the slash on the line of its tool", async () => {
    const { container } = render(await Sheet({ ...sheet, locale: "en" }));
    const part = (name: string) => container.querySelector(`[data-step="${name}"]`);
    const [first, second] = en.Chapters.freelance.tools.split(" / ");

    expect([part("tool-1")?.textContent, part("slash-2")?.textContent, part("tool-2")?.textContent]).toEqual([
      first,
      "/",
      second,
    ]);
    expect(part("slash-1")).toBeNull();
    expect(part("slash-2")?.parentElement).toBe(part("tool-2")?.parentElement);
  });

  it("shows the illustration of the chapter", async () => {
    render(await Sheet({ ...sheet, locale: "en", children: <svg data-testid="illustration" /> }));

    expect(within(screen.getByRole("article")).getByTestId("illustration")).toBeTruthy();
  });

  it("turns every other spread around, with the illustration on the left", async () => {
    const { container } = render(
      <>
        {await Sheet({ ...sheet, locale: "en" })}
        {await Sheet({ ...sheet, chapter: "nowy-styl", scenario: nowyStylScenario, step: nowyStylStep, locale: "en" })}
      </>,
    );
    const images = [...container.querySelectorAll('[data-step="image"]')];

    expect(images.map((image) => image.classList.contains("col-start-1"))).toEqual([false, true]);
  });

  it("sets a longer title smaller", async () => {
    render(await Sheet({ ...sheet, locale: "en", titleSize: "large" }));
    const large = screen.getByRole("heading", { level: 2 }).className;
    cleanup();
    render(await Sheet({ ...sheet, locale: "en" }));
    const medium = screen.getByRole("heading", { level: 2 }).className;

    expect([large, medium].map((name) => /text-\[([\d.]+)cqw\]/.exec(name)?.[1])).toEqual(["9.5", "7.6"]);
  });

  it.each(languages)("casts its cursors with their labels in $locale", async ({ locale, messages }) => {
    const { container } = render(await Sheet({ ...sheet, locale }));

    expect(
      [...container.querySelectorAll("[data-pointer] strong")].map((label) => label.getAttribute("data-label")),
    ).toEqual(Object.values(messages.Cursors));
  });

  it.each(languages)("leads on to the next chapter, pointing down, in $locale", async ({ locale, messages }) => {
    render(await Sheet({ ...sheet, locale }));
    const link = screen.getByRole("link", { name: messages.Chapters["nowy-styl"].name });

    expect(link.getAttribute("href")).toBe("#sheet-nowy-styl");
    expect(link.querySelector("svg")?.classList.contains("rotate-135")).toBe(true);
    expect(screen.getByRole("region").id).toBe("sheet-freelance");
  });

  it.each(languages)(
    "leads back to the top of the page from the last chapter in $locale",
    async ({ locale, messages }) => {
      const last = { chapter: "worldline", scenario: worldlineScenario, step: worldlineStep } as const;
      render(await Sheet({ ...sheet, ...last, locale }));
      const link = screen.getByRole("link", { name: messages.Sheet.top });

      expect(link.getAttribute("href")).toBe("#top");
      expect(link.querySelector("svg")?.classList.contains("-rotate-45")).toBe(true);
    },
  );

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await Sheet({ ...sheet, locale }));

    await expectAccessible(container);
  });
});
