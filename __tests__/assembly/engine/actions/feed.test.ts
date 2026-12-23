import { describe, expect, it } from "vitest";

import { feedAction as feed } from "@/assembly/engine/actions/feed";

function measure() {
  const element = document.createElementNS("http://www.w3.org/2000/svg", "path");

  return { element, origin: new DOMRect(), left: 100, top: 20, width: 200, height: 40, end: 2, options: {} };
}

describe("feed", () => {
  it("builds its step, without a frame", () => {
    expect(feed.builds).toBe(true);
    expect(feed.prepare(measure()).frame).toBeUndefined();
  });

  it("pulls the step down, its grip moving a little to the left", () => {
    const { at } = feed.prepare(measure());

    expect([0, 0.5, 1].map(at)).toEqual([
      { x: 276, y: 20 },
      { x: 268, y: 40 },
      { x: 260, y: 60 },
    ]);
  });

  it("brings out the bottom of the step first, with its top edge held in place, and smoothly", () => {
    const step = measure();
    const { style } = step.element;
    const { render } = feed.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect([style.opacity, style.translate]).toEqual(["0", ""]);

    render?.({ time: 0.25, amount: 0.25 });
    expect(style.opacity).toBe("1");
    expect(style.translate).toMatch(/^0(px)? -75%$/);
    expect(style.clipPath).toMatch(/^inset\(75%/);

    render?.({ time: 0.26, amount: 0.26 });
    expect(style.translate).toMatch(/ -74%$/);

    render?.({ time: 1, amount: 1 });
    expect([style.translate, style.clipPath]).toEqual(["", "none"]);
  });

  it("is measured where it ends", () => {
    const { element } = measure();

    element.style.translate = "0 -50%";

    feed.clear?.(element);

    expect(element.style.translate).toBe("");
  });
});
