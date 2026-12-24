import { afterEach, describe, expect, it, vi } from "vitest";

import { measureStretch } from "@/assembly/engine/lines";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("measureStretch", () => {
  it("measures the lines right inside the step unstretched, against the widest of them", () => {
    const element = document.createElement("h1");

    element.style.setProperty("--stretch", "2");
    element.innerHTML = "<span>First</span><span>Second <span>inner</span></span><b><span>Copy</span></b>";
    Object.defineProperty(element, "clientWidth", { value: 150 });
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      // A line still stretched would measure wider than it is.
      const isStretched = element.style.getPropertyValue("--stretch") !== "1";

      return new DOMRect(0, 0, isStretched ? 1000 : this.textContent.length * 10, 20);
    });

    const { lines, scale } = measureStretch(element);

    expect(lines.map((line) => line.firstChild?.textContent)).toEqual(["First", "Second "]);
    expect(element.style.getPropertyValue("--stretch")).toBe("1");
    expect(scale).toBe(150 / 120);
  });
});
