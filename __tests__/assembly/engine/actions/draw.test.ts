import { describe, expect, it } from "vitest";

import type { MeasuredStep } from "@/assembly/engine/actions/action";
import { drawAction as draw } from "@/assembly/engine/actions/draw";
import { ease } from "@/assembly/engine/clock";

function measure(options: MeasuredStep["options"] = {}): MeasuredStep {
  const element = document.createElement("p");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options };
}

describe("draw", () => {
  it("builds its step", () => {
    expect(draw.builds).toBe(true);
  });

  it("points from the top left corner of the step to its bottom right one, along the cursors' easing", () => {
    const { at } = draw.prepare(measure());

    expect(at(0)).toEqual({ x: 10, y: 20 });
    expect(at(0.5)).toEqual({ x: 10 + 100 * ease(0.5), y: 20 + 40 * ease(0.5) });
    expect(at(1)).toEqual({ x: 110, y: 60 });
  });

  it("fades the step in as its frame closes", () => {
    const step = measure();
    const { render } = draw.prepare(step);

    render?.({ time: 1.5, amount: 0.5 });
    expect(step.element.style.opacity).toBe("0");
    render?.({ time: 2.01, amount: 1 });
    expect(Number(step.element.style.opacity)).toBeCloseTo(0.5);
    render?.({ time: 2.5, amount: 1 });
    expect(step.element.style.opacity).toBe("1");
  });

  it("leaves the opacity to an effect when the step does not fade in", () => {
    expect(draw.prepare(measure({ fadeIn: false })).render).toBeUndefined();
  });

  it("grows a frame labeled with its size", () => {
    const { frame } = draw.prepare(measure());

    expect(frame?.reach(0.5)).toBe(ease(0.5));
    expect(frame?.label(99.6, 40.2, 1)).toBe("100 × 40");
  });
});
