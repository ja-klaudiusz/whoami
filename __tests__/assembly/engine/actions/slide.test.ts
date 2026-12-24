import { describe, expect, it } from "vitest";

import { slideAction as slide } from "@/assembly/engine/actions/slide";

const svg = "http://www.w3.org/2000/svg";

/** A step 200 × 100 on the page, 20 to the right of the step before it and 10 higher. */
function measure() {
  const group = document.createElementNS(svg, "g");
  const before = document.createElementNS(svg, "g");
  const element = document.createElementNS(svg, "g");

  before.dataset.step = "original";
  element.dataset.step = "copy";
  group.append(before, element);
  before.getBoundingClientRect = () => new DOMRect(80, 60, 200, 100);
  element.getBoundingClientRect = () => new DOMRect(100, 50, 200, 100);

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 100, height: 40, end: 2, options: {} };
}

describe("slide", () => {
  it("builds its step", () => {
    expect(slide.builds).toBe(true);
  });

  it("shows the copy over the step before it, then slides it to its place, in percent of its own box", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = slide.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect([style.opacity, style.translate]).toEqual(["0", ""]);

    render?.({ time: 0.25, amount: 0.25 });
    expect([style.opacity, style.translate]).toEqual(["1", "-10% 10%"]);

    render?.({ time: 0.625, amount: 0.625 });
    const [x, y] = style.translate.split(" ").map(parseFloat);

    expect(x).toBeGreaterThan(-10);
    expect(x).toBeLessThan(0);
    expect(y).toBeCloseTo(-x);

    render?.({ time: 1, amount: 1 });
    expect([style.opacity, style.translate]).toEqual(["1", ""]);
    expect(style.transformBox).toBe("fill-box");
  });

  it("holds the copy near its top right corner while it slides", () => {
    const { at } = slide.prepare(measure());

    expect(at(0)).toEqual({ x: 10 + 80 - 20, y: 20 + 10 + 12 });
    expect(at(1)).toEqual({ x: 90, y: 32 });
  });

  it("clears its move, so that the step is measured in its place", () => {
    const step = measure();

    slide.prepare(step).render?.({ time: 0.25, amount: 0.25 });
    slide.clear?.(step.element);

    expect(step.element.style.translate).toBe("");
  });

  it("frames the whole step once the copy shows, with the shortcut on the label", () => {
    const { frame } = slide.prepare(measure());

    expect(frame?.from).toBe(0.25);
    expect(frame?.reach(0.5)).toBe(1);
    expect(frame?.label(100, 40, 1)).toBe("⌘ V");
  });

  it("does not move a step that has no box", () => {
    const step = measure();

    step.element.getBoundingClientRect = () => new DOMRect();
    slide.prepare(step).render?.({ time: 0.25, amount: 0.25 });

    expect(step.element.style.translate).toBe("0% 0%");
  });

  it("slides only from a step, not from another element before it", () => {
    const step = measure();

    step.element.before(document.createElementNS(svg, "title"));

    expect(() => slide.prepare(step)).toThrow("The step copy has no step before it to slide from");
  });

  it("needs a step before it to slide from", () => {
    const step = measure();

    step.element.previousElementSibling?.remove();

    expect(() => slide.prepare(step)).toThrow("The step copy has no step before it to slide from");
  });
});
