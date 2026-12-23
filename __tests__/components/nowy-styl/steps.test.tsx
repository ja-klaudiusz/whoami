import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ChairVariantsPoster } from "@/components/nowy-styl/ChairVariantsPoster";
import { nowyStylScenario, nowyStylStep } from "@/components/nowy-styl/nowyStylScenario";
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
      chapter: "nowy-styl",
      scenario: nowyStylScenario,
      step: nowyStylStep,
      titleSize: "large",
      children: <ChairVariantsPoster />,
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The sheet has no assembly root");

  return root;
}

describe("the Nowy Styl sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const root = await renderSheet("en");

    for (const name of namedSteps(nowyStylScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles(await renderSheet(locale), nowyStylScenario);
  });

  it("sets every tool of the chapter in the line of tools", async () => {
    const root = await renderSheet("en");

    expect(root.querySelector('[data-step="tools"]')?.textContent).toBe(en.Chapters["nowy-styl"].tools);
  });

  it("pastes its five tools as slowly as any other part, and the slashes between them by another cursor", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const root = await renderSheet("en");
    const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;
    const steps = (role: "qa" | "architecture") => nowyStylScenario.cursors[role]?.map(({ step }) => step);

    expect(steps("qa")).toEqual([
      "navigation",
      "ink-1",
      "ink-2",
      "ink-3",
      "ink-4",
      "tools-rule",
      "tool-1",
      "tool-2",
      "tool-3",
      "tool-4",
      "tool-5",
    ]);
    expect(steps("architecture")).toEqual(["folio", "role", "slash-2", "slash-3", "slash-4", "slash-5"]);

    assembleUntil(root, nowyStylScenario, 5.75);
    expect([part("tool-2"), part("slash-3")].map(({ style }) => style.opacity)).toEqual(["1", "1"]);
    expect(part("tool-3").style.translate).not.toBe("");
    expect([part("slash-4"), part("tool-4")].map(({ style }) => style.opacity)).toEqual(["0", "0"]);
  });

  it("recolors the first pasted chair, then pastes the next ones quickly, one after another", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const root = await renderSheet("en");
    const chair = (name: string) => root.querySelector<SVGElement>(`[data-step="${name}"]`)!;
    const variants = [1, 2, 3, 4, 5].map((index) => chair(`variant-${index}`));
    const recolored = (name: string) => Number(chair(name).style.getPropertyValue("--recolor"));

    assembleUntil(root, nowyStylScenario, 5.8);
    expect(variants.map(({ style }) => style.opacity)).toEqual(["1", "0", "0", "0", "0"]);
    expect(recolored("variant-1")).toBeGreaterThan(0);
    expect(recolored("variant-1")).toBeLessThan(1);

    assembleUntil(root, nowyStylScenario, 7.5);
    expect(variants.map(({ style }) => style.opacity)).toEqual(["1", "1", "1", "0", "0"]);
    expect(recolored("variant-1")).toBe(1);
  });

  it("pastes the finish as a white chair, and then turns it yellow", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const root = await renderSheet("en");
    const chair = (name: string) => root.querySelector<SVGElement>(`[data-step="${name}"]`)!;

    assembleUntil(root, nowyStylScenario, 8.45);
    expect([chair("variant-5").style.opacity, chair("finish").style.opacity]).toEqual(["1", "1"]);
    expect(chair("finish").style.getPropertyValue("--recolor")).toBe("0");
  });
});
