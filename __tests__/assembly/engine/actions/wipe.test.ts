import { describe, expect, it } from "vitest";

import { wipeAction as wipe } from "@/assembly/engine/actions/wipe";

function measure() {
  const element = document.createElement("p");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options: {} };
}

describe("wipe", () => {
  it("builds its step, without a frame", () => {
    expect(wipe.builds).toBe(true);
    expect(wipe.prepare(measure()).frame).toBeUndefined();
  });

  it("sweeps across the middle of the step from left to right", () => {
    const { at } = wipe.prepare(measure());

    expect([0, 0.5, 1].map(at)).toEqual([
      { x: 10, y: 40 },
      { x: 60, y: 40 },
      { x: 110, y: 40 },
    ]);
  });

  it("shows the step up to the cursor", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = wipe.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect(style.opacity).toBe("0");

    render?.({ time: 0.75, amount: 0.75 });
    expect(style.opacity).toBe("1");
    expect(style.clipPath).toContain("inset(0");
    expect(style.clipPath).toContain("25%");

    render?.({ time: 1, amount: 1 });
    expect(style.clipPath).toBe("none");
  });
});
