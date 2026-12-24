import { describe, expect, it } from "vitest";

import { measureAction } from "@/assembly/engine/actions/measure";

function measureStep() {
  const element = document.createElementNS("http://www.w3.org/2000/svg", "g");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options: {} };
}

describe("measure", () => {
  it("does not build its step, which is already finished", () => {
    expect(measureAction.builds).toBe(false);
  });

  it("points at the bottom right corner of the step the whole time, and leaves the step as it is", () => {
    const { at, render } = measureAction.prepare(measureStep());

    expect(at(0)).toEqual({ x: 110, y: 60 });
    expect(at(1)).toEqual({ x: 110, y: 60 });
    expect(render).toBeUndefined();
  });

  it("frames all of the step at once, with its size on the label", () => {
    const { frame } = measureAction.prepare(measureStep());

    expect(frame?.reach(0)).toBe(1);
    expect(frame?.label(100.4, 39.6, 1)).toBe("100 × 40");
  });
});
