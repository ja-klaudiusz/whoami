import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Cover } from "@/components/cover/Cover";
import { coverScenario } from "@/components/cover/coverScenario";
import type { Locale } from "@/i18n/routing";
import { expectAssembles } from "@tests/helpers/assemble";
import { namedSteps } from "@tests/helpers/scenario";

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

describe("the cover and its scenario", () => {
  it("has an element for every step the cursors work on", async () => {
    const steps = stepsIn(await renderCover("en"));

    for (const name of namedSteps(coverScenario)) {
      expect(steps).toContain(name);
    }
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow }) as unknown as typeof window.matchMedia;

    expectAssembles(await renderCover(locale), coverScenario);
  });
});
