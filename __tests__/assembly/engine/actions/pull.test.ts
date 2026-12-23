import { describe, expect, it, vi } from "vitest";

import { pullAction as pull } from "@/assembly/engine/actions/pull";
import { pullEvent } from "@/assembly/scenario";
import { fakePathGeometry } from "@tests/helpers/geometry";

const svg = "http://www.w3.org/2000/svg";

fakePathGeometry();

/** A path in a picture twice as large on the page as its own units. */
function measure() {
  const picture = document.createElementNS(svg, "svg");

  picture.setAttribute("viewBox", "0 0 200 100");
  picture.getBoundingClientRect = () => new DOMRect(50, 30, 400, 200);
  const element = document.createElementNS(svg, "path");

  element.dataset.step = "cord";
  picture.append(element);
  const origin = new DOMRect(10, 10, 600, 400);

  return { element, origin, left: 0, top: 0, width: 0, height: 0, end: 2, options: {} };
}

describe("pull", () => {
  it("leaves its step as it is, without a frame", () => {
    expect(pull.builds).toBe(false);
    expect(pull.prepare(measure()).frame).toBeUndefined();
  });

  it("goes along the path of the step, on the page", () => {
    const { at } = pull.prepare(measure());

    // The path runs ten units down and to the right.
    expect([0, 0.5, 1].map(at)).toEqual([
      { x: 40, y: 20 },
      { x: 50, y: 30 },
      { x: 60, y: 40 },
    ]);
  });

  it("tells the step how far along its path the cursor is, once for every move", () => {
    const step = measure();
    const pulled = vi.fn<(amount: number) => void>();

    step.element.addEventListener(pullEvent, (event) => pulled((event as CustomEvent<number>).detail));
    const { render } = pull.prepare(step);

    for (const amount of [0, 0, 0.5, 0.5, 1]) render?.({ time: amount, amount });

    expect(pulled.mock.calls).toEqual([[0], [0.5], [1]]);
  });

  it("names a step that is not a path in a picture", () => {
    const loose = document.createElementNS(svg, "path");

    loose.dataset.step = "cord";
    const group = measure();
    const notPath = document.createElementNS(svg, "g");

    notPath.dataset.step = "cord";
    group.element.ownerSVGElement?.append(notPath);

    expect(() => pull.prepare({ ...measure(), element: loose })).toThrow("The step cord is not a path to pull along");
    expect(() => pull.prepare({ ...group, element: notPath })).toThrow("The step cord is not a path to pull along");
    const outside = document.createElement("div");

    outside.dataset.step = "cord";
    expect(() => pull.prepare({ ...measure(), element: outside })).toThrow("The step cord is not a path to pull along");
  });
});
