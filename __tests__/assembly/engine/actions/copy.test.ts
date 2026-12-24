import { describe, expect, it } from "vitest";

import { copyAction as copy } from "@/assembly/engine/actions/copy";

function measure() {
  const element = document.createElementNS("http://www.w3.org/2000/svg", "g");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options: {} };
}

describe("copy", () => {
  it("does not build its step, which is already finished", () => {
    expect(copy.builds).toBe(false);
  });

  it("points at the top right corner of the step the whole time, and leaves the step as it is", () => {
    const { at, render } = copy.prepare(measure());

    expect(at(0)).toEqual({ x: 110, y: 20 });
    expect(at(1)).toEqual({ x: 110, y: 20 });
    expect(render).toBeUndefined();
  });

  it("frames all of the step at once, with the shortcut on the label", () => {
    const { frame } = copy.prepare(measure());

    expect(frame?.reach(0)).toBe(1);
    expect(frame?.label(100, 40, 1)).toBe("⌘ C");
  });
});
