import { describe, expect, it } from "vitest";

import { traceAction as trace } from "@/assembly/engine/actions/trace";
import type { StepElement } from "@/assembly/engine/actions/action";

const svg = "http://www.w3.org/2000/svg";

/**
 * A path from (10, 0) down to (10, 20) and then right to (50, 20), in its own coordinates, shown
 * 200 × 50 on the sheet from (100, 30). jsdom has no geometry of paths, so the path brings its
 * own.
 */
function measure(element: StepElement = path()) {
  return { element, origin: new DOMRect(), left: 100, top: 30, width: 200, height: 50, end: 2, options: {} };
}

function path() {
  const element = document.createElementNS(svg, "path");

  element.dataset.step = "approved";
  Object.assign(element, {
    getTotalLength: () => 60,
    getBBox: () => new DOMRect(10, 0, 40, 20),
    getPointAtLength: (length: number) => (length <= 20 ? { x: 10, y: length } : { x: length - 10, y: 20 }),
  });

  return element;
}

describe("trace", () => {
  it("builds its step, without a frame", () => {
    expect(trace.builds).toBe(true);
    expect(trace.prepare(measure()).frame).toBeUndefined();
  });

  it("goes along the path, from its start to its end, where the path is shown on the sheet", () => {
    const { at } = trace.prepare(measure());

    expect([0, 1 / 3, 1].map(at)).toEqual([
      { x: 100, y: 30 },
      { x: 100, y: 80 },
      { x: 300, y: 80 },
    ]);
  });

  it("draws the path behind the cursor with one dash as long as the path", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = trace.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect(style.opacity).toBe("0");

    render?.({ time: 0.75, amount: 0.75 });
    expect([style.opacity, style.strokeDasharray, style.strokeDashoffset]).toEqual(["1", "1", "0.25"]);

    render?.({ time: 1, amount: 1 });
    expect(style.strokeDashoffset).toBe("0");
  });

  it("names a step that is not a path", () => {
    const group = document.createElementNS(svg, "g");

    group.dataset.step = "badge";

    expect(() => trace.prepare(measure(group))).toThrow("The step badge is not a path to trace");
  });
});
