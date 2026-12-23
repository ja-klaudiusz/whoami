import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RuleEnginePoster } from "@/components/rdc-core/RuleEnginePoster";
import { rdcCoreScenario, rdcCoreStep } from "@/components/rdc-core/rdcCoreScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { fakePathGeometry } from "@tests/helpers/geometry";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

// The check of the input is traced along a straight path.
fakePathGeometry();

async function renderSheet(locale: Locale) {
  const messages = { en, pl }[locale];
  const { container } = render(
    await Sheet({
      locale,
      chapter: "rdc-core",
      scenario: rdcCoreScenario,
      step: rdcCoreStep,
      titleSize: "large",
      illustrationSize: "small",
      buttons: [
        {
          link: rdcCoreStep("project-link"),
          label: rdcCoreStep("project-label"),
          href: "#",
          text: messages.Sheet.source,
          look: "solid",
        },
        {
          link: rdcCoreStep("demo-link"),
          label: rdcCoreStep("demo-label"),
          href: "#demo",
          text: messages.Chapters["rdc-core"].demo,
          look: "outline",
        },
      ],
      children: <RuleEnginePoster />,
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The sheet has no assembly root");
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;

  return { root, part };
}

describe("the RDC-Core sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const { root } = await renderSheet("en");

    for (const name of namedSteps(rdcCoreScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles((await renderSheet(locale)).root, rdcCoreScenario);
  });

  it("sets every tool of the chapter in the line of tools", async () => {
    const { part } = await renderSheet("en");

    expect(part("tools").textContent).toBe(en.Chapters["rdc-core"].tools);
  });

  it("builds the choices one after another, and checks the input last", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");
    const choices = () => [1, 2, 3].map((choice) => part(`choice-${choice}`).style.opacity);

    assembleUntil(root, rdcCoreScenario, 6.6);
    expect(choices()).toEqual(["1", "0", "0"]);
    expect(Number(part("valid").style.strokeDashoffset)).toBe(1);

    assembleUntil(root, rdcCoreScenario, 8.5);
    expect(choices()).toEqual(["1", "1", "1"]);
    expect(Number(part("valid").style.strokeDashoffset)).toBeGreaterThan(0);
    expect(Number(part("valid").style.strokeDashoffset)).toBeLessThan(1);
  });

  it("makes the buttons, and checks the one to the source code before the one to the demo", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");
    const isChecked = () => ["project-link", "demo-link"].map((name) => part(name).hasAttribute("data-checking"));

    assembleUntil(root, rdcCoreScenario, 7.4);
    expect(part("project-label").style.clipPath).toMatch(/^polygon/);
    expect(part("demo-link").style.opacity).toBe("0");

    assembleUntil(root, rdcCoreScenario, 8.8);
    expect(["project-label", "demo-label"].map((name) => part(name).style.clipPath)).toEqual(["none", "none"]);
    expect(isChecked()).toEqual([true, false]);

    assembleUntil(root, rdcCoreScenario, 9.5);
    expect(isChecked()).toEqual([false, true]);
  });
});
