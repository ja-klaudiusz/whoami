import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Sheet } from "@/components/sheet/Sheet";
import { WorkshopPoster } from "@/components/workshops/WorkshopPoster";
import { workshopsScenario, workshopsStep } from "@/components/workshops/workshopsScenario";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

async function renderSheet(locale: Locale) {
  const { container } = render(
    await Sheet({
      locale,
      chapter: "workshops",
      scenario: workshopsScenario,
      step: workshopsStep,
      titleSize: "medium",
      children: <WorkshopPoster />,
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The sheet has no assembly root");
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;

  return { root, part };
}

describe("the Workshops sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const { root } = await renderSheet("en");

    for (const name of namedSteps(workshopsScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles((await renderSheet(locale)).root, workshopsScenario);
  });

  it("sets every tool of the chapter in the line of tools", async () => {
    const { part } = await renderSheet("en");

    expect(part("tools").textContent).toBe(en.Chapters.workshops.tools);
  });

  it("draws the brackets before the slash, and flashes the grid as the tag is complete", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");
    const drawn = (step: string) => part(step).querySelector("path")!.style.strokeDashoffset;

    assembleUntil(root, workshopsScenario, 4.6);
    expect([drawn("open"), drawn("close"), part("slash").style.opacity]).toEqual(["0", "0", "0"]);

    assembleUntil(root, workshopsScenario, 5.46);
    expect(drawn("slash")).toBe("0");
    expect(Number(root.querySelector<SVGElement>("[data-guides]")!.style.strokeOpacity)).toBeGreaterThan(0.5);
  });
});
