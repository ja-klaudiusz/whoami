import { afterEach, describe, expect, it, vi } from "vitest";

import { measureStretch } from "@/assembly/engine/lines";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("measureStretch", () => {
  it("measures the lines right inside the step unstretched, against the widest of them", () => {
    const element = document.createElement("h1");

    element.style.setProperty("--stretch", "2");
    element.innerHTML =
      "<span>First</span><span>Second <span>inner</span></span><b><span>A much longer copy</span></b>";
    Object.defineProperty(element, "clientWidth", { value: 150 });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      // A line still stretched would measure wider than it is.
      const isStretched = element.style.getPropertyValue("--stretch") !== "1";

      return new DOMRect(0, 0, isStretched ? 1000 : this.textContent.length * 10, 20);
    });

    // The widest line right inside the step is "Second inner", wider than "First"; the copy inside
    // the plate is wider still, but not one of the step's lines.
    expect(measureStretch(element)).toBe(150 / 120);
    expect(element.style.getPropertyValue("--stretch")).toBe("1");
  });

  it("names the step when it has no lines", () => {
    const element = document.createElement("h1");

    element.dataset.step = "title";

    expect(() => measureStretch(element)).toThrow("The step title has no lines to stretch");
  });
});
