import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProofTarget } from "@/components/print/ProofTarget";

describe("ProofTarget", () => {
  it("is hidden from assistive technology and sized by its caller", () => {
    const { container } = render(<ProofTarget className="w-full" />);

    const target = container.querySelector("svg");

    expect(target?.getAttribute("aria-hidden")).toBe("true");
    expect(target?.getAttribute("class")).toBe("w-full");
  });

  it("prints three ink plates of nineteen rings each, blended like overlapping inks", () => {
    const { container } = render(<ProofTarget />);

    const plates = [...container.querySelectorAll("g.mix-blend-multiply")];

    expect(plates.map((plate) => plate.querySelectorAll("circle").length)).toEqual([19, 19, 19]);
    expect(plates.map((plate) => plate.classList[1])).toEqual([
      "stroke-proof-cyan",
      "stroke-proof-magenta",
      "stroke-proof-yellow",
    ]);
  });
});
