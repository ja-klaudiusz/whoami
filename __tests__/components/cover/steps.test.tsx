import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { coverTimeline } from "@/assembly/timeline";
import { Cover } from "@/components/cover/Cover";

// The profile renders on its own below, because a server component cannot be rendered inside another one here.
vi.mock("@/components/cover/ProfileTicket", () => ({ ProfileTicket: () => null }));
vi.mock("@/components/cover/Cursors", () => ({ Cursors: () => null }));
vi.mock("@/hooks/useCoverAssembly", () => ({ useCoverAssembly: () => {} }));

describe("the cover and its timeline", () => {
  it("has an element for every step the cursors work on", async () => {
    const { ProfileTicket } = await vi.importActual<typeof import("@/components/cover/ProfileTicket")>(
      "@/components/cover/ProfileTicket",
    );
    const cover = render(await Cover({ locale: "en" }));
    const ticket = render(await ProfileTicket({ locale: "en" }));
    const steps = [cover, ticket].flatMap(({ container }) =>
      [...container.querySelectorAll("[data-step]")].map((element) => element.getAttribute("data-step")),
    );

    for (const name of [
      "rule",
      "bio",
      "ticket",
      "next",
      ...coverTimeline(true)
        .flat()
        .map((task) => task.step),
    ]) {
      expect(steps).toContain(name);
    }
  });
});
