import { describe, expect, it } from "vitest";

import type { MeasuredStep } from "@/assembly/engine/actions/action";
import { overprintAction as overprint } from "@/assembly/engine/actions/overprint";
import type { StepOptions } from "@/assembly/scenario";

/** A step 200 × 100 on the sheet. */
function measure(options: StepOptions = {}): MeasuredStep {
  const element = document.createElement("b");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 200, height: 100, end: 2, options };
}

// The numbers of a transform, in order.
const numbersOf = (transform: string) => (transform.match(/-?[\d.]+/g) ?? []).map(Number);

describe("overprint", () => {
  it("builds its step", () => {
    expect(overprint.builds).toBe(true);
  });

  it("pastes the copy a little off its place, and hides it until then", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = overprint.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect([style.opacity, style.transform]).toEqual(["0", ""]);

    render?.({ time: 0.1, amount: 0.1 });
    expect([style.opacity, style.transform]).toEqual(["1", "translate(2px, 3px)"]);
  });

  it("drags the copy into its place by the offset of its step", () => {
    const step = measure({ overprintOffset: [-0.1, 0.2] });
    const { style } = step.element;
    const { render } = overprint.prepare(step);

    render?.({ time: 0.2, amount: 0.2 });
    expect(style.transform).toBe("translate(-20px, 20px)");

    render?.({ time: 0.6, amount: 0.6 });
    const [x, y] = numbersOf(style.transform);

    expect(x).toBeGreaterThan(-20);
    expect(x).toBeLessThan(0);
    expect(y).toBeCloseTo(-x);

    render?.({ time: 1, amount: 1 });
    expect([style.opacity, style.transform]).toEqual(["1", ""]);
  });

  it("holds the copy by the same point all along, as it moves", () => {
    const { at } = overprint.prepare(measure());

    expect(at(0)).toEqual({ x: 10 + 64 + 2, y: 20 + 40 + 3 });
    expect(at(0.2)).toEqual(at(0));
    expect(at(1)).toEqual({ x: 74, y: 60 });
  });

  it("moves its frame with the copy, with the shortcut on the label", () => {
    const { frame } = overprint.prepare(measure());

    expect(frame?.reach(0.5)).toBe(1);
    expect(frame?.shift?.(0)).toEqual({ x: 2, y: 3 });
    expect(frame?.shift?.(1)).toEqual({ x: 0, y: 0 });
    expect(frame?.label(200, 100, 1)).toBe("⌘ V");
  });

  it("clears its move, so that the step is measured in its place", () => {
    const step = measure();

    overprint.prepare(step).render?.({ time: 0.1, amount: 0.1 });
    overprint.clear?.(step.element);

    expect(step.element.style.transform).toBe("");
  });
});
