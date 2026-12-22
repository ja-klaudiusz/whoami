import { render } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { Sheet } from "@/components/sheet/Sheet";
import { PaymentPoster } from "@/components/worldline/PaymentPoster";
import { worldlineScenario, worldlineStep } from "@/components/worldline/worldlineScenario";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

// jsdom has no geometry of paths: the mark of approval gets a straight one, ten units long.
const geometry = {
  getTotalLength: () => 10,
  getBBox: () => new DOMRect(0, 0, 10, 10),
  getPointAtLength: (length: number) => ({ x: length, y: length }),
};

beforeAll(() => {
  Object.assign(SVGElement.prototype, geometry);
});

afterAll(() => {
  for (const name of Object.keys(geometry)) Reflect.deleteProperty(SVGElement.prototype, name);
});

async function renderSheet(locale: Locale) {
  const { container } = render(
    await Sheet({
      locale,
      chapter: "worldline",
      scenario: worldlineScenario,
      step: worldlineStep,
      titleSize: "medium",
      children: <PaymentPoster />,
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");
  if (!root) throw new Error("The sheet has no assembly root");
  return root;
}

describe("the Worldline sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const root = await renderSheet("en");

    for (const name of namedSteps(worldlineScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles(await renderSheet(locale), worldlineScenario);
  });

  it("sets every tool of the chapter in the line of tools, with the slash inside a tool kept in it", async () => {
    const root = await renderSheet("en");

    expect(root.querySelector('[data-step="tools"]')?.textContent).toBe(en.Chapters.worldline.tools);
    expect(root.querySelector('[data-step="tool-4"]')?.textContent).toBe("CI/CD");
  });

  it("makes the payment by one cursor, and gives the rail to the cursor of the note and the tools to another", () => {
    const steps = (role: "design" | "ai" | "qa") => worldlineScenario.cursors[role]?.map(({ step }) => step);

    expect(steps("qa")).toEqual(["image", "card", "chip", "details", "signal", "badge", "approved"]);
    expect(steps("ai")).toEqual(["navigation", "ink-1", "ink-2", "ink-3", "ink-4", "note"]);
    expect(steps("design")).toEqual([
      "title",
      "tools-rule",
      "tool-1",
      "tool-2",
      "tool-3",
      "tool-4",
      "tool-5",
      "rail-link",
    ]);
  });

  it("traces the mark of approval last, on the badge", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const root = await renderSheet("en");
    const part = (name: string) => root.querySelector<SVGElement>(`[data-step="${name}"]`)!;

    assembleUntil(root, worldlineScenario, 8.45);
    expect(part("badge").style.opacity || "1").toBe("1");
    expect(Number(part("approved").style.strokeDashoffset)).toBeGreaterThan(0);
    expect(Number(part("approved").style.strokeDashoffset)).toBeLessThan(1);
  });
});
