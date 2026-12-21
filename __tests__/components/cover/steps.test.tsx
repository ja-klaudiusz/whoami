import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createScene } from "@/assembly/engine/scene";
import { Cover } from "@/components/cover/Cover";
import { coverScenario } from "@/components/cover/coverScenario";
import type { Locale } from "@/i18n/routing";

// A server component cannot be rendered inside another one here, so the profile renders on its own and a copy of it
// fills the place the cover keeps for it.
vi.mock("@/components/cover/ProfileTicket", () => ({ ProfileTicket: () => <div data-profile-slot="" /> }));
vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

async function renderCover(locale: Locale) {
  const { ProfileTicket } = await vi.importActual<typeof import("@/components/cover/ProfileTicket")>(
    "@/components/cover/ProfileTicket",
  );
  const cover = render(await Cover({ locale }));
  const ticket = render(await ProfileTicket({ locale }));
  const profile = ticket.container.firstElementChild?.cloneNode(true);
  if (profile) cover.container.querySelector("[data-profile-slot]")?.append(profile);
  const root = cover.container.querySelector<HTMLElement>("[data-assembly]");
  if (!root) throw new Error("The cover has no assembly root");
  return root;
}

function stepsIn(root: HTMLElement) {
  return [...root.querySelectorAll("[data-step]")].map((element) => element.getAttribute("data-step"));
}

const rangeRect = Range.prototype.getBoundingClientRect;

beforeEach(() => {
  // jsdom lays nothing out: every glyph is the same small rectangle, and element boxes stay empty.
  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 8, 16);
});

afterEach(() => {
  Range.prototype.getBoundingClientRect = rangeRect;
});

describe("the cover and its scenario", () => {
  it("has an element for every step the cursors work on", async () => {
    const steps = stepsIn(await renderCover("en"));
    const taskSteps = Object.values(coverScenario.cursors).flatMap((tasks = []) => tasks.map((task) => task.step));
    const effectSteps = (coverScenario.effects ?? []).flatMap((effect) => (effect.step ? [effect.step] : []));

    for (const name of [...taskSteps, ...effectSteps, ...Object.keys(coverScenario.steps ?? {})]) {
      expect(steps).toContain(name);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;
    const root = await renderCover(locale);
    const scene = createScene(
      root,
      coverScenario,
      Object.keys(coverScenario.cursors).map(() => 0),
    );
    scene.setViewport(10_000);

    // Frame by frame, so every task, effect and label rule of the scenario runs on the real markup.
    let frames = 0;
    while (scene.tick(1 / 30) && frames < 60 * 30) frames++;

    expect(scene.tick(1 / 30)).toBe(false);
    for (const step of root.querySelectorAll<HTMLElement | SVGElement>("[data-step]")) {
      expect(step.style.clipPath || "none").toBe("none");
      expect(step.style.opacity || "1").toBe("1");
      expect(step.hasAttribute("inert")).toBe(false);
    }
  });
});
