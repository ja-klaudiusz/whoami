import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProofTarget } from "@/components/print/ProofTarget";
import { expectAccessible } from "@tests/helpers/axe";

describe("ProofTarget", () => {
  it("is hidden from assistive technology and sized by its caller", () => {
    const { container } = render(<ProofTarget className="w-full" />);

    const target = container.querySelector("svg");

    expect(target?.getAttribute("aria-hidden")).toBe("true");
    expect(target?.getAttribute("class")).toBe("isolate bg-paper w-full");
  });

  it("blends its plates on its own paper, apart from the rest of the page", () => {
    const { container } = render(<ProofTarget />);

    expect(container.querySelector("svg")?.getAttribute("class")).toBe("isolate bg-paper");
  });

  it("prints three ink plates of nineteen rings each, blended like overlapping inks", () => {
    const { container } = render(<ProofTarget />);

    const plates = [...container.querySelectorAll("g.mix-blend-multiply")];

    expect(plates.map((plate) => plate.querySelectorAll("circle").length)).toEqual([19, 19, 19]);
    expect(plates.map((plate) => [...plate.classList].find((name) => name.startsWith("stroke-")))).toEqual([
      "stroke-proof-cyan",
      "stroke-proof-magenta",
      "stroke-proof-yellow",
    ]);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ProofTarget />);

    await expectAccessible(container);
  });
});
