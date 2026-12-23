import { expect } from "vitest";

import { createScene } from "@/assembly/engine/scene";
import type { Scenario } from "@/assembly/scenario";

// Runs a scenario on the markup of its sheet frame by frame, until a moment or to the end, and
// returns whether it still runs. jsdom lays nothing out: every glyph is the same small rectangle,
// and element boxes stay empty.
function assemble(root: HTMLElement, scenario: Scenario, until = Infinity) {
  const rangeRect = Range.prototype.getBoundingClientRect;

  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 8, 16);

  try {
    const scene = createScene(
      root,
      scenario,
      Object.keys(scenario.cursors).map(() => 0),
    );

    scene.setViewport(10_000);

    const frame = 1 / 30;
    let frames = 0;
    let isRunning = true;

    while (isRunning && frames < Math.min(until / frame, 60 * 30)) {
      isRunning = scene.tick(frame);
      frames++;
    }

    return isRunning;
  } finally {
    Range.prototype.getBoundingClientRect = rangeRect;
  }
}

/** Runs the scenario of a sheet up to a moment, in seconds, and leaves the sheet as it is then. */
export function assembleUntil(root: HTMLElement, scenario: Scenario, seconds: number) {
  assemble(root, scenario, seconds);
}

/** Runs the scenario of a sheet to the end, and fails when a step is not finished then. */
export function expectAssembles(root: HTMLElement, scenario: Scenario) {
  expect(assemble(root, scenario)).toBe(false);

  for (const step of root.querySelectorAll<HTMLElement | SVGElement>("[data-step]")) {
    expect(step.style.clipPath || "none").toBe("none");
    expect(step.style.opacity || "1").toBe("1");
    expect(step.hasAttribute("inert")).toBe(false);
  }
}
