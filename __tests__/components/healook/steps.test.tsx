import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FaceScanPoster } from "@/components/healook/FaceScanPoster";
import { healookScenario, healookStep } from "@/components/healook/healookScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

async function renderSheet(locale: Locale) {
  const { container } = render(
    await Sheet({
      locale,
      chapter: "healook",
      scenario: healookScenario,
      step: healookStep,
      titleSize: "large",
      illustrationSize: "small",
      children: <FaceScanPoster />,
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The sheet has no assembly root");
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;

  return { root, part };
}

describe("the Healook sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const { root } = await renderSheet("en");

    for (const name of namedSteps(healookScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles((await renderSheet(locale)).root, healookScenario);
  });

  it("sets every tool of the chapter in the line of tools", async () => {
    const { part } = await renderSheet("en");

    expect(part("tools").textContent).toBe(en.Chapters.healook.tools);
  });

  it("scans the printed face with the beam before it marks the landmarks", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");

    assembleUntil(root, healookScenario, 5.6);
    expect(part("face").style.clipPath).toBe("none");
    expect(part("beam").style.translate).not.toBe("");
    expect(part("landmarks").style.opacity).toBe("0");

    assembleUntil(root, healookScenario, 7.7);
    expect([part("beam").style.translate, part("landmarks").style.clipPath]).toEqual(["", "none"]);
  });
});
