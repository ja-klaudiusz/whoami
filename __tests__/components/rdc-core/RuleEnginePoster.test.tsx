import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RuleEnginePoster } from "@/components/rdc-core/RuleEnginePoster";

describe("RuleEnginePoster", () => {
  it("shows the input, its branches, the rule and the choices it leaves, as a picture assistive technology skips", () => {
    const { container } = render(<RuleEnginePoster />);
    const steps = [...container.querySelectorAll<SVGElement>("[data-step]")].map(({ dataset }) => dataset.step);

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(steps).toEqual(["branches", "choice-1", "choice-2", "choice-3", "input", "valid", "rule"]);
  });

  it("makes the check of the input a path one unit long, so a cursor can trace it", () => {
    const { container } = render(<RuleEnginePoster />);
    const mark = container.querySelector('[data-step="valid"]');

    expect([mark?.tagName, mark?.getAttribute("pathLength")]).toEqual(["path", "1"]);
  });

  it("gives each choice an ink of its own", () => {
    const { container } = render(<RuleEnginePoster />);
    const inks = [1, 2, 3].map((choice) => container.querySelector(`[data-step="choice-${choice}"]`)?.classList[0]);

    expect(inks).toEqual(["fill-cyan", "fill-magenta", "fill-yellow"]);
  });
});
