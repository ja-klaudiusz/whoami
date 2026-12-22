import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { freelanceScenario, freelanceStep } from "@/components/freelance/freelanceScenario";
import { StorefrontPoster } from "@/components/freelance/StorefrontPoster";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";
import pl from "@/messages/pl.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

async function renderSheet(locale: Locale) {
  const { container } = render(
    await Sheet({
      locale,
      chapter: "freelance",
      scenario: freelanceScenario,
      step: freelanceStep,
      children: <StorefrontPoster year="08" />,
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");
  if (!root) throw new Error("The sheet has no assembly root");
  return root;
}

describe("the freelance sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const root = await renderSheet("en");

    for (const name of namedSteps(freelanceScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles(await renderSheet(locale), freelanceScenario);
  });

  it("pastes the rule over the tools, and then each tool on its own", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const root = await renderSheet("pl");
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;

    expect(part("tools").textContent).toBe(pl.Chapters.freelance.tools);
    assembleUntil(root, freelanceScenario, 7.2);
    expect(part("tools-rule").style.opacity).toBe("1");
    expect(Number(part("tool-1").style.opacity)).toBeGreaterThan(0);
    expect(part("tool-1").style.translate).not.toBe("");
    expect(part("tool-3").style.opacity).toBe("0");
  });

  it("prints the inks on the rail one after another, then types the link back to the top", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const root = await renderSheet("en");
    const inks = [...root.querySelectorAll<HTMLElement>('[data-step="navigation"] [data-ink]')];
    const link = root.querySelector<HTMLElement>('[data-step="top-link"]')!;
    const arrow = link.querySelector("svg")!;

    assembleUntil(root, freelanceScenario, 9.5);
    expect(Number(inks[0].style.opacity)).toBeGreaterThan(0);
    expect(inks[3].style.opacity).toBe("0");
    expect(link.style.clipPath).toBe("inset(100%)");

    assembleUntil(root, freelanceScenario, 10.1);
    expect(inks.map((ink) => ink.style.opacity)).toEqual(["1", "1", "1", "1"]);
    expect(link.style.clipPath).toMatch(/^polygon/);
    expect(link.inert).toBe(true);
    expect(arrow.style.opacity).toBe("0");

    assembleUntil(root, freelanceScenario, 10.6);
    expect(link.inert).toBe(false);
    expect(arrow.style.opacity).toBe("1");
    expect(arrow.style.translate).toBe("0px");
  });
});
