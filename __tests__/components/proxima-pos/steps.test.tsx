import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ReceiptPoster } from "@/components/proxima-pos/ReceiptPoster";
import { proximaPosScenario, proximaPosStep } from "@/components/proxima-pos/proximaPosScenario";
import { Sheet } from "@/components/sheet/Sheet";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

async function renderSheet(locale: Locale) {
  const texts = { en, pl }[locale].Chapters["proxima-pos"];
  const { container } = render(
    await Sheet({
      locale,
      chapter: "proxima-pos",
      scenario: proximaPosScenario,
      step: proximaPosStep,
      titleSize: "medium",
      buttons: [
        {
          link: proximaPosStep("project-link"),
          label: proximaPosStep("project-label"),
          href: "#",
          text: texts.site,
          look: "solid",
        },
      ],
      children: <ReceiptPoster ticket={texts.ticket} order={texts.order} />,
    }),
  );
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The sheet has no assembly root");
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;

  return { root, part };
}

describe("the Proxima POS sheet and its scenario", () => {
  it("has one element for every step the scenario names", async () => {
    const { root } = await renderSheet("en");

    for (const name of namedSteps(proximaPosScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles((await renderSheet(locale)).root, proximaPosScenario);
  });

  it("sets every tool of the chapter in the line of tools", async () => {
    const { part } = await renderSheet("en");

    expect(part("tools").textContent).toBe(en.Chapters["proxima-pos"].tools);
  });

  it("feeds the ticket out of the printer before it prints on it", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");

    assembleUntil(root, proximaPosScenario, 4.6);
    expect(part("receipt").style.translate).toMatch(/^0(px)? -/);
    expect(part("order").style.opacity).toBe("0");

    assembleUntil(root, proximaPosScenario, 7.2);
    expect([part("receipt").style.translate, part("order").style.clipPath]).toEqual(["", "none"]);
  });

  it("makes the button to the product, and checks it once its label is typed", async () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    const { root, part } = await renderSheet("en");

    assembleUntil(root, proximaPosScenario, 8.8);
    expect(part("project-label").style.clipPath).toMatch(/^polygon/);
    expect(part("project-link").hasAttribute("data-checking")).toBe(false);

    assembleUntil(root, proximaPosScenario, 9.8);
    expect(part("project-label").style.clipPath).toBe("none");
    expect(part("project-link").hasAttribute("data-checking")).toBe(true);
  });
});
