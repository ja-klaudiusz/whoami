import { describe, expect, it } from "vitest";

import { scanAction as scan } from "@/assembly/engine/actions/scan";

function measure(element: HTMLElement | SVGElement) {
  return {
    element,
    origin: new DOMRect(0, 0, 400, 340),
    left: 100,
    top: 160,
    width: 200,
    height: 4,
    end: 2,
    options: {},
  };
}

/** A line in a picture 340 pixels high. */
function beamInPicture() {
  const picture = document.createElementNS("http://www.w3.org/2000/svg", "svg");

  picture.getBoundingClientRect = () => new DOMRect(0, 0, 420, 340);
  const beam = document.createElementNS("http://www.w3.org/2000/svg", "g");

  picture.append(beam);

  return beam;
}

describe("scan", () => {
  it("builds its step, without a frame", () => {
    expect(scan.builds).toBe(true);
    expect(scan.prepare(measure(beamInPicture())).frame).toBeUndefined();
  });

  it("holds the right end of the step, from above the picture's middle to below it, and back", () => {
    const { at } = scan.prepare(measure(beamInPicture()));

    expect([0, 0.65, 1].map(at)).toEqual([
      { x: 300, y: 51 },
      { x: 300, y: 273 },
      { x: 300, y: 162 },
    ]);
  });

  it("names a step that is not in a picture", () => {
    const line = document.createElement("div");

    line.dataset.step = "beam";

    expect(() => scan.prepare(measure(line))).toThrow("The step beam is not in a picture to scan");
  });

  it("waits unseen above its picture until the task, moves in percent of the picture, and ends in its place", () => {
    const step = measure(beamInPicture());
    const { style } = step.element;
    const { render } = scan.prepare(step);

    render?.({ time: 0, amount: 0 });
    expect(style.opacity).toBe("0");
    expect(parseFloat(style.translate.split(" ")[1])).toBeCloseTo(-(111 / 340) * 100);

    render?.({ time: 0.65, amount: 0.65 });
    expect(style.opacity).toBe("1");
    expect(parseFloat(style.translate.split(" ")[1])).toBeCloseTo((111 / 340) * 100);

    render?.({ time: 1, amount: 1 });
    expect(style.translate).toBe("");
  });

  it("is measured in its place", () => {
    const beam = beamInPicture();

    beam.style.translate = "0 20%";

    scan.clear?.(beam);

    expect(beam.style.translate).toBe("");
  });
});
