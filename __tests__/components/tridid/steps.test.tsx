import { act, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Sheet } from "@/components/sheet/Sheet";
import { TurningChair } from "@/components/tridid/TurningChair";
import { trididScenario, trididStep } from "@/components/tridid/trididScenario";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

async function renderSheet(locale: Locale) {
  const messages = { en, pl }[locale];
  const { container } = render(
    await Sheet({
      locale,
      chapter: "tridid",
      scenario: trididScenario,
      step: trididStep,
      titleSize: "large",
      buttons: [
        {
          link: trididStep("project-link"),
          label: trididStep("project-label"),
          href: "#",
          text: messages.Sheet.visit,
          look: "solid",
        },
        {
          link: trididStep("demo-link"),
          label: trididStep("demo-label"),
          href: "#demo",
          text: messages.Chapters.tridid.demo,
          look: "outline",
        },
      ],
      children: (
        <TurningChair
          step={trididStep("model")}
          sliderStep={trididStep("rotation")}
          label={messages.Chapters.tridid.turn}
        />
      ),
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The sheet has no assembly root");
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;

  return { root, part };
}

describe("the Tridid sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const { root } = await renderSheet("en");

    for (const name of namedSteps(trididScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles((await renderSheet(locale)).root, trididScenario);
  });

  it("prints the chair, then turns it to rest, and then draws its slider", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");
    const angle = () => part("rotation").textContent;
    // The chair turns itself as the cursor tells it to, by a change of its state.
    const assembleAndRenderUntil = (seconds: number) => act(() => assembleUntil(root, trididScenario, seconds));

    assembleAndRenderUntil(3.9);
    expect(part("model").style.clipPath).toMatch(/^inset/);
    expect(angle()).toContain("-55°");

    assembleAndRenderUntil(6.1);
    expect(part("model").style.clipPath).toBe("none");
    expect(angle()).not.toMatch(/-55°|28°/);
    expect(part("rotation").style.opacity).toBe("0");
    // The slider cannot be used before it is drawn.
    expect(part("rotation").inert).toBe(true);

    assembleAndRenderUntil(8.4);
    expect(angle()).toContain("28°");
    expect(part("rotation").style.opacity || "1").toBe("1");
    expect(part("rotation").inert).toBe(false);
  });

  it("draws the project button, then types its label, and only then checks it", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");
    const link = part("project-link");
    const label = part("project-label");

    assembleUntil(root, trididScenario, 8.3);
    expect([link.style.opacity, label.style.clipPath]).toEqual(["0", "inset(100%)"]);

    assembleUntil(root, trididScenario, 8.9);
    expect(link.style.opacity).toBe("1");
    expect(label.style.clipPath).toMatch(/^polygon/);
    expect(link.hasAttribute("data-checking")).toBe(false);

    assembleUntil(root, trididScenario, 9.8);
    expect([label.style.clipPath, link.hasAttribute("data-checking")]).toEqual(["none", true]);
  });

  it("makes the demo button beside it meanwhile, and checks it after the project button", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");
    const isChecked = () => ["project-link", "demo-link"].map((name) => part(name).hasAttribute("data-checking"));

    assembleUntil(root, trididScenario, 9.7);
    expect(part("demo-label").style.clipPath).toMatch(/^polygon/);
    expect(isChecked()).toEqual([true, false]);

    assembleUntil(root, trididScenario, 10.5);
    expect(part("demo-label").style.clipPath).toBe("none");
    expect(isChecked()).toEqual([false, true]);
  });
});
