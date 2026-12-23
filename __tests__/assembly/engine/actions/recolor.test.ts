import { describe, expect, it } from "vitest";

import { recolorAction as recolor } from "@/assembly/engine/actions/recolor";

function measure() {
  const element = document.createElementNS("http://www.w3.org/2000/svg", "g");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options: {} };
}

describe("recolor", () => {
  it("does not build its step, which is already there in its old color", () => {
    expect(recolor.builds).toBe(false);
  });

  it("holds still over the step", () => {
    const { at } = recolor.prepare(measure());

    expect(at(0)).toEqual({ x: 65, y: 38 });
    expect(at(1)).toEqual({ x: 65, y: 38 });
  });

  it("mixes the new color into the step as the task goes on, without a frame", () => {
    const step = measure();
    const { render, frame } = recolor.prepare(step);
    const mixed = () => step.element.style.getPropertyValue("--recolor");

    render?.({ time: 0, amount: 0 });
    expect(mixed()).toBe("0");
    render?.({ time: 0.5, amount: 0.5 });
    expect(mixed()).toBe("0.5");
    render?.({ time: 1, amount: 1 });
    expect(mixed()).toBe("1");
    expect(frame).toBeUndefined();
  });
});
