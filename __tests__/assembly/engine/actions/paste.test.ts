import { describe, expect, it } from "vitest";

import { pasteAction as paste } from "@/assembly/engine/actions/paste";

function measure() {
  const element = document.createElement("p");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options: {} };
}

describe("paste", () => {
  it("builds its step", () => {
    expect(paste.builds).toBe(true);
  });

  it("carries the step by a point near its top right corner, and lets go once it is in place", () => {
    const { at } = paste.prepare(measure());

    expect(at(0)).toEqual({ x: 10 + 100 * (0.8 - 0.12), y: 20 + 40 * (0.25 - 0.24) });
    expect(at(0.72)).toEqual({ x: 90, y: 30 });
    expect(at(1)).toEqual({ x: 90, y: 30 });
  });

  it("brings the step in from above, smaller and faint, and leaves it as it was", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = paste.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect([style.opacity, style.translate, style.scale]).toEqual(["0", "", ""]);

    render?.({ time: 0.36, amount: 0.36 });
    expect([style.opacity, style.translate, style.scale]).toEqual(["1", "-3% -6%", "0.94"]);

    render?.({ time: 1, amount: 1 });
    expect([style.opacity, style.translate, style.scale]).toEqual(["1", "", ""]);
  });

  it("clears its moves, so that the step is measured in its place", () => {
    const step = measure();

    paste.prepare(step).render?.({ time: 0.36, amount: 0.36 });
    paste.clear?.(step.element);

    expect([step.element.style.translate, step.element.style.scale]).toEqual(["", ""]);
  });

  it("frames the whole step as it lands, with the shortcut on the label", () => {
    const { frame } = paste.prepare(measure());

    expect(frame?.from).toBe(0.54);
    expect(frame?.reach(0.6)).toBe(1);
    expect(frame?.label(100, 40, 1)).toBe("⌘ V");
  });
});
