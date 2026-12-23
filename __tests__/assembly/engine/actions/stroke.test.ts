import { describe, expect, it } from "vitest";

import { strokeAction as stroke } from "@/assembly/engine/actions/stroke";

const svg = "http://www.w3.org/2000/svg";

/** A step of two copies of a line, in a picture twice as large on the page as its own units. */
function measure(line = "M0 0 100 0 100 100") {
  const picture = document.createElementNS(svg, "svg");

  picture.setAttribute("viewBox", "0 0 200 100");
  picture.getBoundingClientRect = () => new DOMRect(50, 30, 400, 200);
  const element = document.createElementNS(svg, "g");

  element.dataset.step = "open";

  for (const shift of [0, 10]) {
    const path = document.createElementNS(svg, "path");

    path.setAttribute("d", line);
    path.setAttribute("transform", `translate(${shift} 0)`);
    element.append(path);
  }

  picture.append(element);
  const origin = new DOMRect(10, 10, 600, 400);

  return { element, origin, left: 0, top: 0, width: 0, height: 0, end: 2, options: {} };
}

describe("stroke", () => {
  it("builds its step, without a frame", () => {
    expect(stroke.builds).toBe(true);
    expect(stroke.prepare(measure()).frame).toBeUndefined();
  });

  it("takes the pen along the first line, from its start through its corner to its end, on the page", () => {
    const { at } = stroke.prepare(measure());
    const end = 1 / 1.06;

    expect([0, end / 2, end, 1].map(at)).toEqual([
      { x: 40, y: 20 },
      { x: 240, y: 20 },
      { x: 240, y: 220 },
      { x: 240, y: 220 },
    ]);
  });

  it("ends the pen at the last corner of a line whose stretches differ in length", () => {
    const { at } = stroke.prepare(measure("M0 0 3 1 4 7 1 2"));

    expect(at(1)).toEqual({ x: 42, y: 24 });
  });

  it("slows the pen down at each corner", () => {
    const { at } = stroke.prepare(measure());
    const end = 1 / 1.06;
    const step = (from: number) => at(from + 0.01).x - at(from).x;

    expect(step(end / 4)).toBeGreaterThan(step(0) * 5);
  });

  it("draws each copy of the line a moment after the one before it, and all of them by the end", () => {
    const step = measure();
    const [first, second] = step.element.querySelectorAll("path");
    const { render } = stroke.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect([step.element.style.opacity, first.style.strokeDashoffset]).toEqual(["0", "1"]);

    render?.({ time: 0.5, amount: 0.5 });
    expect(Number(first.style.strokeDashoffset)).toBeLessThan(Number(second.style.strokeDashoffset));
    expect(first.style.strokeDasharray).toBe("1");

    render?.({ time: 1, amount: 1 });
    expect([first, second].map((line) => line.style.strokeDashoffset)).toEqual(["0", "0"]);
  });

  it.each(["M0 0", "M0 0 100", "M0 0 100-5 5"])("names the step of a line without two whole corners, %s", (line) => {
    expect(() => stroke.prepare(measure(line))).toThrow("The line of the step open is not made of straight stretches");
  });

  it("names a step that has no lines in a picture, or a line that is not straight", () => {
    const loose = document.createElementNS(svg, "g");

    loose.dataset.step = "open";

    expect(() => stroke.prepare({ ...measure(), element: loose })).toThrow("The step open has no lines in a picture");
    const outside = document.createElement("div");

    outside.dataset.step = "open";
    outside.append(document.createElementNS(svg, "path"));
    expect(() => stroke.prepare({ ...measure(), element: outside })).toThrow("The step open has no lines in a picture");
    const blank = measure();

    blank.element.querySelector("path")?.removeAttribute("d");
    expect(() => stroke.prepare(blank)).toThrow("The line of the step open is not made of straight stretches");
    expect(() => stroke.prepare(measure("M0 0Q50 50 100 0"))).toThrow(
      "The line of the step open is not made of straight stretches",
    );
  });
});
