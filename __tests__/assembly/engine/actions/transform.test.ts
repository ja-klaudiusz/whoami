import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { MeasuredStep } from "@/assembly/engine/actions/action";
import { transformAction as transform } from "@/assembly/engine/actions/transform";
import { ease } from "@/assembly/engine/clock";
import type { StepOptions } from "@/assembly/scenario";

// A name of two lines in a step 120 × 40, whose widest line is 100px wide unstretched; it starts
// at half its size, turned by -10 degrees.
function measure(lines = ["First", "Second"], options: StepOptions = { transformFrom: [0.5, -10] }): MeasuredStep {
  const element = document.createElement("h1");

  element.dataset.step = "name";
  element.innerHTML = lines.map((line) => `<span>${line}</span>`).join("");
  Object.defineProperty(element, "clientWidth", { value: 120 });

  return { element, origin: new DOMRect(), left: 10, top: 20, width: 120, height: 40, end: 2, options };
}

const poseOf = ({ element: { style } }: MeasuredStep) => [
  style.scale,
  style.rotate,
  style.getPropertyValue("--stretch"),
];

beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return new DOMRect(0, 0, this.textContent === "Second" ? 100 : 80, 20);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("transform", () => {
  it("leaves its step shown all along, so it builds nothing", () => {
    expect(transform.builds).toBe(false);
  });

  it("clears the pose the step starts from, so that it is measured in its place", () => {
    const { element } = measure();

    element.style.scale = "0.5";
    transform.clear?.(element);

    expect([element.style.scale, element.style.rotate]).toEqual(["none", "none"]);
  });

  it("scales the step up, then turns it level, then widens its lines until the widest fills it", () => {
    const step = measure();
    const { render } = transform.prepare(step);

    render?.({ time: 1, amount: 0 });
    expect(poseOf(step)).toEqual(["0.5", "-10deg", "1"]);
    render?.({ time: 1.3, amount: 0.3 });
    expect(poseOf(step)).toEqual(["1", "-10deg", "1"]);
    render?.({ time: 1.64, amount: 0.64 });
    expect(poseOf(step)).toEqual(["1", "0deg", "1"]);
    render?.({ time: 1.86, amount: 0.86 });
    expect(Number(step.element.style.getPropertyValue("--stretch"))).toBeGreaterThan(1);
    render?.({ time: 2, amount: 1 });
    expect(poseOf(step)).toEqual(["", "", "1.2"]);
  });

  it("drags the bottom right corner, turns the step from past the top right one, then drags the side", () => {
    const { at } = transform.prepare(measure());

    // The bottom right corner of the lines, at half the size and turned by -10 degrees.
    const angle = (-10 * Math.PI) / 180;
    const [x, y] = [(-60 + 100) / 2, 20 / 2];

    expect(at(0).x).toBeCloseTo(70 + x * Math.cos(angle) - y * Math.sin(angle));
    expect(at(0).y).toBeCloseTo(40 + x * Math.sin(angle) + y * Math.cos(angle));
    expect(at(0.64)).toEqual({ x: 70 + 40 + 18, y: 40 - 20 - 18 });
    expect(at(0.72)).toEqual({ x: 70 + 40, y: 40 });
    expect(at(1)).toEqual({ x: 130, y: 40 });

    const midway = at(0.68);

    expect(midway.x).toBeCloseTo(110 + 18 * (1 - ease(0.5)));
    expect(midway.y).toBeCloseTo(2 + 38 * ease(0.5));
    expect(at(0.34).x).toBeGreaterThan(at(0.3).x);
  });

  it("follows the step with a transform frame that scales and turns with it", () => {
    const { frame } = transform.prepare(measure());

    expect(frame?.hasSideHandles).toBe(true);
    expect(frame?.reach(0)).toBe(0.5);
    expect(frame?.reachAcross?.(0)).toBeCloseTo(0.5 * (100 / 120));
    expect(frame?.turn?.(0)).toBe(-10);
    expect(frame?.shift?.(1)).toEqual({ x: 0, y: 0 });
    expect([frame?.reach(1), frame?.reachAcross?.(1), frame?.turn?.(1)]).toEqual([1, 1, 0]);

    const shift = frame?.shift?.(0.3);
    const angle = (-10 * Math.PI) / 180;

    // Level again only later, so the top left corner is still turned about the center.
    expect(shift?.x).toBeCloseTo(60 - 60 * Math.cos(angle) + 20 * Math.sin(angle));
  });

  it("labels the frame with its size, and with its angle while it turns", () => {
    const { frame } = transform.prepare(measure());

    expect(frame?.label(100.4, 40, 0.2)).toBe("100 × 40");
    expect(frame?.label(120, 40, 0.51)).toMatch(/^-\d\.\d°$/);
    // Nearly level, it reads level, never as a negative zero.
    expect(frame?.label(120, 40, 0.6399)).toBe("0.0°");
    expect(frame?.label(120, 40, 0.9)).toBe("120 × 40");
  });

  it("starts a step that has no pose to start from level and at its full size", () => {
    const step = measure(undefined, {});
    const { render } = transform.prepare(step);

    render?.({ time: 1, amount: 0 });
    expect(poseOf(step)).toEqual(["1", "0deg", "1"]);
  });

  it("names the step when it has no lines", () => {
    expect(() => transform.prepare(measure([]))).toThrow("The step name has no lines to transform");
  });
});
