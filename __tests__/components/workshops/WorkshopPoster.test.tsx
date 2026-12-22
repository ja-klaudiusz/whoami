import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WorkshopPoster } from "@/components/workshops/WorkshopPoster";

describe("WorkshopPoster", () => {
  it("shows the guides of a grid and the pieces of a tag, as a picture assistive technology skips", () => {
    const { container } = render(<WorkshopPoster />);
    const steps = [...container.querySelectorAll<SVGElement>("[data-step]")].map(({ dataset }) => dataset.step);

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(steps).toEqual(["open", "close", "slash"]);
    expect(container.querySelector("[data-guides]")?.getAttribute("stroke-dasharray")).toBe("3 5");
  });

  it("draws each piece six times, as lines a pen can trace", () => {
    const { container } = render(<WorkshopPoster />);
    const lines = (step: string) => [...container.querySelectorAll(`[data-step="${step}"] path`)];

    for (const step of ["open", "close", "slash"]) {
      expect(
        lines(step).map((line) => line.getAttribute("pathLength")),
        step,
      ).toEqual(Array(6).fill("1"));
    }
  });

  it("spreads each ring from where its line starts", () => {
    const { container } = render(<WorkshopPoster />);
    const ring = container.querySelector('[data-touch="close"]');

    expect([ring?.getAttribute("cx"), ring?.getAttribute("cy")]).toEqual(["377", "294"]);
  });

  it("keeps the grid and the rings faint through their strokes, which print leaves as they are", () => {
    const { container } = render(<WorkshopPoster />);
    const faint = [...container.querySelectorAll("[data-guides], [data-touch]")];

    expect(faint.map((part) => part.getAttribute("stroke-opacity"))).toEqual(["0.16", "0", "0", "0"]);
    expect(container.querySelectorAll("[opacity]")).toHaveLength(0);
  });
});
