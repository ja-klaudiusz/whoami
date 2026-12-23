import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { MeasuredStep } from "@/assembly/engine/actions/action";
import { typeAction as type } from "@/assembly/engine/actions/type";

const origin = new DOMRect(5, 5, 500, 500);

const rangeRect = Range.prototype.getBoundingClientRect;

// Each glyph is 10px wide on one line, 16px high, starting 15px from the left of the page.
beforeEach(() => {
  Range.prototype.getBoundingClientRect = function (this: Range) {
    const left = 15 + this.startOffset * 10;

    return new DOMRect(left, 25, 10, 16);
  };
});

afterEach(() => {
  Range.prototype.getBoundingClientRect = rangeRect;
});

function measure(text: string | null = "abc"): MeasuredStep {
  const element = document.createElement("p");

  if (text !== null) element.textContent = text;

  return { element, origin, left: 10, top: 20, width: 30, height: 16, end: 2, options: {} };
}

describe("type", () => {
  it("builds its step", () => {
    expect(type.builds).toBe(true);
  });

  it("points at the edge of each glyph in turn, with the height of its line", () => {
    const { at, lines } = type.prepare(measure());

    expect(lines).toHaveLength(4);
    expect(at(0)).toEqual({ x: 10, y: 20, height: 16 });
    expect(at(0.5)).toEqual({ x: 20, y: 20, height: 16 });
    expect(at(1)).toEqual({ x: 40, y: 20, height: 16 });
  });

  it("hides the text before the cursor starts and shows all of it when the cursor is done", () => {
    const step = measure();
    const { render } = type.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect(step.element.style.clipPath).toBe("inset(100%)");
    render?.({ time: 2, amount: 1 });
    expect(step.element.style.clipPath).toBe("none");
  });

  it("shows the text up to the cursor", () => {
    const step = measure();
    const { render } = type.prepare(step);

    render?.({ time: 1, amount: 0.5 });
    expect(step.element.style.clipPath).toBe("polygon(-2px -2px, 102% -2px, 102% 0px, 10px 0px, 10px 17px, -2px 17px)");
  });

  it("draws no frame", () => {
    expect(type.prepare(measure()).frame).toBeUndefined();
  });

  it("names a step that holds more than plain text", () => {
    const step = measure(null);

    step.element.dataset.step = "bio";
    step.element.append(document.createElement("b"));

    expect(() => type.prepare(step)).toThrow("A typed step must hold plain text: bio");
  });
});
