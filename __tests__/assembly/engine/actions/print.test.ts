import { describe, expect, it } from "vitest";

import { printAction as print } from "@/assembly/engine/actions/print";

function measure() {
  const element = document.createElementNS("http://www.w3.org/2000/svg", "g");

  return { element, origin: new DOMRect(), left: 100, top: 20, width: 200, height: 40, end: 2, options: {} };
}

describe("print", () => {
  it("builds its step, without a frame", () => {
    expect(print.builds).toBe(true);
    expect(print.prepare(measure()).frame).toBeUndefined();
  });

  it("runs down the step near its right edge", () => {
    const { at } = print.prepare(measure());

    expect([0, 0.5, 1].map(at)).toEqual([
      { x: 274, y: 20 },
      { x: 274, y: 40 },
      { x: 274, y: 60 },
    ]);
  });

  it("shows the step from its top down to the cursor", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = print.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect(style.opacity).toBe("0");

    render?.({ time: 0.75, amount: 0.75 });
    expect(style.opacity).toBe("1");
    expect(style.clipPath).toContain("25%");

    render?.({ time: 1, amount: 1 });
    expect(style.clipPath).toBe("none");
  });
});
