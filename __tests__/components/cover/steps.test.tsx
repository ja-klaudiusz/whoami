import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { coverScenario } from "@/components/cover/coverScenario";
import { Cover } from "@/components/cover/Cover";

// The profile renders on its own below, because a server component cannot be rendered inside another one here.
vi.mock("@/components/cover/ProfileTicket", () => ({ ProfileTicket: () => null }));
vi.mock("@/assembly/useAssembly", () => ({ useAssembly: () => {} }));

describe("the cover and its scenario", () => {
  it("has an element for every step the cursors work on", async () => {
    const { ProfileTicket } = await vi.importActual<typeof import("@/components/cover/ProfileTicket")>(
      "@/components/cover/ProfileTicket",
    );
    const cover = render(await Cover({ locale: "en" }));
    const ticket = render(await ProfileTicket({ locale: "en" }));
    const steps = [cover, ticket].flatMap(({ container }) =>
      [...container.querySelectorAll("[data-step]")].map((element) => element.getAttribute("data-step")),
    );

    const taskSteps = Object.values(coverScenario.cursors).flatMap((tasks = []) => tasks.map((task) => task.step));
    const effectSteps = (coverScenario.effects ?? []).flatMap((effect) => (effect.step ? [effect.step] : []));

    for (const name of [...taskSteps, ...effectSteps, ...Object.keys(coverScenario.steps ?? {})]) {
      expect(steps).toContain(name);
    }
  });
});
