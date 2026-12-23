import { describe, expect, it } from "vitest";

import { tapAction as tap } from "@/assembly/engine/actions/tap";

function measure() {
  const element = document.createElement("p");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options: {} };
}

describe("tap", () => {
  it("builds its step, without a frame", () => {
    expect(tap.builds).toBe(true);
    expect(tap.prepare(measure()).frame).toBeUndefined();
  });

  it("crosses the step from its bottom right corner to its top left one", () => {
    const { at } = tap.prepare(measure());

    expect(at(0)).toEqual({ x: 110, y: 60 });
    expect(at(1)).toEqual({ x: 10, y: 20 });
  });

  it("shows the step in the first half, and presses it in the middle", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = tap.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect([style.opacity, style.transform]).toEqual(["0", ""]);

    render?.({ time: 0.5, amount: 0.5 });
    expect([style.opacity, style.transform]).toEqual(["1", "scale(0.84)"]);

    render?.({ time: 1, amount: 1 });
    expect([style.opacity, style.transform]).toEqual(["1", ""]);
  });

  it("clears the press, so that the step is measured at its size", () => {
    const step = measure();

    tap.prepare(step).render?.({ time: 0.5, amount: 0.5 });
    tap.clear?.(step.element);

    expect(step.element.style.transform).toBe("");
  });
});
