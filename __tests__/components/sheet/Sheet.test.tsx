import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { educationScenario, educationStep } from "@/components/education/educationScenario";
import { freelanceScenario, freelanceStep } from "@/components/freelance/freelanceScenario";
import { nowyStylScenario, nowyStylStep } from "@/components/nowy-styl/nowyStylScenario";
import { Sheet } from "@/components/sheet/Sheet";
import { trididScenario, trididStep } from "@/components/tridid/trididScenario";
import { sheetCount } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { formatSheetNumber } from "@/utils/format";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: vi.fn() }));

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
  {
    locale: "en",
    messages: en,
    rail: `Sheet 02/${formatSheetNumber(sheetCount)} — Experience`,
    projectRail: `Sheet 05/${formatSheetNumber(sheetCount)} — Independent project`,
    educationRail: `Sheet ${formatSheetNumber(sheetCount)}/${formatSheetNumber(sheetCount)} — ${en.Sheet.education}`,
  },
  {
    locale: "pl",
    messages: pl,
    rail: `Arkusz 02/${formatSheetNumber(sheetCount)} — Doświadczenie`,
    projectRail: `Arkusz 05/${formatSheetNumber(sheetCount)} — Własny projekt`,
    educationRail: `Arkusz ${formatSheetNumber(sheetCount)}/${formatSheetNumber(sheetCount)} — ${pl.Sheet.education}`,
  },
] as const;

describe("Sheet", () => {
  it.each(languages)("tells the story of its chapter in $locale", async ({ locale, messages, rail }) => {
    render(await Sheet({ ...sheet, locale }));
    const { heading, period, role, body, note, tools } = messages.Chapters.freelance;

    const region = screen.getByRole("region", { name: heading });

    expect(within(region).getByRole("heading", { level: 2, name: heading })).toBeInTheDocument();

    for (const text of [rail, messages.Sheet.author, period, role, body, note, tools]) {
      expect(within(region).getByText(wholeText(text))).toBeInTheDocument();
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

    expect(within(screen.getByRole("article")).getByTestId("illustration")).toBeInTheDocument();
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

  it("gives a smaller illustration less of the spread", async () => {
    const { rerender } = render(await Sheet({ ...sheet, locale: "en", illustrationSize: "small" }));
    const small = screen.getByRole("article").className;

    rerender(await Sheet({ ...sheet, locale: "en" }));
    const large = screen.getByRole("article").className;

    expect([small, large].map((name) => /grid-cols-\[([\d.]+)fr_1fr\]/.exec(name)?.[1])).toEqual(["1.55", "1.04"]);
  });

  it("sets a longer title smaller", async () => {
    const { rerender } = render(await Sheet({ ...sheet, locale: "en", titleSize: "large" }));
    const large = screen.getByRole("heading", { level: 2 }).className;

    rerender(await Sheet({ ...sheet, locale: "en" }));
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

    expect(link).toHaveAttribute("href", locale === "en" ? "/nowy-styl/" : "/pl/nowy-styl/");
    expect(link.querySelector("svg")?.classList.contains("rotate-135")).toBe(true);
    expect(screen.getByRole("region").id).toBe("sheet-freelance");
    expect(screen.getByRole("region").tabIndex).toBe(-1);
  });

  it.each(languages)(
    "names the last chapter education, and leads back to the top of the page from it, in $locale",
    async ({ locale, messages, educationRail }) => {
      const last = { chapter: "education", scenario: educationScenario, step: educationStep } as const;

      render(await Sheet({ ...sheet, ...last, details: <p>Details</p>, locale }));
      const link = screen.getByRole("link", { name: messages.Sheet.top });

      expect(link).toHaveAttribute("href", locale === "en" ? "/" : "/pl/");
      expect(link.querySelector("svg")?.classList.contains("-rotate-45")).toBe(true);
      expect(screen.getByText(wholeText(educationRail))).toBeInTheDocument();
    },
  );

  it.each(languages)(
    "names a chapter of its own a project, and leads out of the sheet by its buttons, in new tabs, in $locale",
    async ({ locale, messages, projectRail }) => {
      const { visit } = messages.Sheet;
      const { url, demo, demoUrl } = messages.Chapters.tridid;
      const project = {
        chapter: "tridid",
        scenario: trididScenario,
        step: trididStep,
        buttons: [
          {
            link: trididStep("project-link"),
            label: trididStep("project-label"),
            href: url,
            text: visit,
            look: "solid",
          },
          {
            link: trididStep("demo-link"),
            label: trididStep("demo-label"),
            href: demoUrl,
            text: demo,
            look: "outline",
          },
        ],
      } as const;

      render(await Sheet({ ...sheet, ...project, locale }));
      const links = [visit, demo].map((name) => screen.getByRole("link", { name }));

      expect(screen.getByText(wholeText(projectRail))).toBeInTheDocument();
      expect(
        links.map((link) => [link.getAttribute("href"), link.getAttribute("target"), link.getAttribute("rel")]),
      ).toEqual([
        [url, "_blank", "noopener noreferrer"],
        [demoUrl, "_blank", "noopener noreferrer"],
      ]);
      expect(links.map((link) => link.querySelector("[data-step]")?.textContent)).toEqual([visit, demo]);
      expect(links.map((link) => link.classList.contains("bg-ink"))).toEqual([true, false]);
    },
  );

  it("has no buttons on a chapter without a project", async () => {
    render(await Sheet({ ...sheet, locale: "en" }));

    expect(screen.queryByRole("link", { name: en.Sheet.visit })).not.toBeInTheDocument();
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await Sheet({ ...sheet, locale }));

    await expectAccessible(container);
  });
});
