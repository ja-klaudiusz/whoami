import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { StepMarker } from "@/assembly";
import { BookPoster } from "@/components/education/BookPoster";
import { pulls, type Pull } from "@/components/education/bookModel";
import { EducationDetails } from "@/components/education/EducationDetails";
import { educationScenario, educationStep } from "@/components/education/educationScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { fakePathGeometry } from "@tests/helpers/geometry";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

fakePathGeometry();

async function renderSheet(locale: Locale) {
  const { container } = render(
    await Sheet({
      locale,
      chapter: "education",
      scenario: educationScenario,
      step: educationStep,
      titleSize: "large",
      details: <EducationDetails label="Education and training" tables={[]} />,
      children: (
        <BookPoster
          initial="A"
          pullSteps={Object.fromEntries(pulls.map((name) => [name, educationStep(name)])) as Record<Pull, StepMarker>}
        />
      ),
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The sheet has no assembly root");
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;

  return { root, part };
}

describe("the Education sheet and its scenario", () => {
  it("has one element for every step the scenario names, and no line of tools", async () => {
    const { root } = await renderSheet("en");

    for (const name of namedSteps(educationScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }

    expect(root.querySelector('[data-step="tools-rule"]')).toBeNull();
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles((await renderSheet(locale)).root, educationScenario);
  });

  it("keeps the panel shut until its bar is drawn, and draws the plus after the square", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");
    const summary = part("tools");

    assembleUntil(root, educationScenario, 5);
    expect(summary.inert).toBe(true);

    assembleUntil(root, educationScenario, 6.9);
    expect([part("plus-box").style.clipPath === "none", part("plus-across").style.opacity]).toEqual([false, "0"]);

    assembleUntil(root, educationScenario, 7.8);
    expect([summary.inert, part("plus-down").style.opacity]).toEqual([false, "1"]);
  });
});
