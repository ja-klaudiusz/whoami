import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChairVariantsPoster } from "@/components/nowy-styl/ChairVariantsPoster";

describe("ChairVariantsPoster", () => {
  it("shows one chair, five variants, and the chosen finish, as a picture assistive technology skips", () => {
    const { container } = render(<ChairVariantsPoster />);
    const steps = [...container.querySelectorAll<SVGElement>("[data-step]")].map(({ dataset }) => dataset.step);

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(steps).toEqual(["original", "variant-1", "variant-2", "variant-3", "variant-4", "variant-5", "finish"]);
    expect(container.querySelectorAll("[data-step] > path")).toHaveLength(7);
  });

  it("gives the first variant and the finish their new color by --recolor, which they show without the cursors", () => {
    const { container } = render(<ChairVariantsPoster />);
    const fill = (step: string) => container.querySelector(`[data-step="${step}"] path`)?.getAttribute("class");

    expect(fill("variant-1")).toContain("var(--color-magenta),var(--color-light-paper)_calc(var(--recolor,1)");
    expect(fill("finish")).toContain("var(--color-light-paper),var(--color-yellow)_calc(var(--recolor,1)");
    expect(fill("variant-2")).toBe("fill-light-paper");
  });

  it("places every chair to the right of the one before, and higher", () => {
    const { container } = render(<ChairVariantsPoster />);
    const places = [...container.querySelectorAll("[data-step] path")].map((chair) => chair.getAttribute("transform"));

    expect(places).toEqual([0, 1, 2, 3, 4, 5, 6].map((index) => `translate(${index * 24 - 24} ${60 - index * 10})`));
  });
});
