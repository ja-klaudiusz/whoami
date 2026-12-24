import { describe, expect, it } from "vitest";

import type { MeasuredStep } from "@/assembly/engine/actions/action";
import { checkAction as check } from "@/assembly/engine/actions/check";

function measure(options: MeasuredStep["options"] = {}): MeasuredStep {
  const element = document.createElement("section");

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options };
}

describe("check", () => {
  it("does not build its step, which is already finished", () => {
    expect(check.builds).toBe(false);
  });

  it("points at the bottom right corner of the step the whole time", () => {
    const { at } = check.prepare(measure());

    expect(at(0)).toEqual({ x: 110, y: 60 });
    expect(at(1)).toEqual({ x: 110, y: 60 });
  });

  it("points at the top right corner when the step asks for it", () => {
    expect(check.prepare(measure({ checkCorner: "top-right" })).at(0.5)).toEqual({ x: 110, y: 20 });
  });

  it("leaves a step that is not a control as it is", () => {
    expect(check.prepare(measure()).render).toBeUndefined();
  });

  it("shows a control as under the pointer while it checks it", () => {
    const step = { ...measure(), element: document.createElement("button") };
    const { render } = check.prepare(step);
    const isPointed = () => step.element.hasAttribute("data-checking");

    render?.({ time: 0, amount: 0 });
    expect(isPointed()).toBe(false);
    render?.({ time: 0.5, amount: 0.5 });
    expect(isPointed()).toBe(true);
    render?.({ time: 1, amount: 1 });
    expect(isPointed()).toBe(false);
  });

  it("frames all of the step at once and marks it as checked", () => {
    const { frame } = check.prepare(measure());

    expect(frame?.reach(0)).toBe(1);
    expect(frame?.label(100, 40, 1)).toBe("✓ OK");
  });
});
