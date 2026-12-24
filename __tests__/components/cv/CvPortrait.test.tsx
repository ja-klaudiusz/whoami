import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CvPortrait } from "@/components/cv/CvPortrait";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/assets/portrait.jpg", () => ({ default: { src: "/portrait.jpg", width: 400, height: 400 } }));

describe("CvPortrait", () => {
  it("shows the photo in the circle of the target, hidden from assistive technology", () => {
    const { container } = render(<CvPortrait className="w-full" />);
    const photo = container.querySelector("image");

    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(photo).toHaveAttribute("href", "/portrait.jpg");
    expect(photo).toHaveAttribute("clip-path", "url(#cv-portrait)");
    expect(container.querySelector("#cv-portrait circle")).toHaveAttribute("r", "96");
  });

  it("prints three ink plates under the photo, in place of the rings", () => {
    const { container } = render(<CvPortrait className="w-full" />);
    const plates = [...container.querySelectorAll("circle.mix-blend-multiply")];

    expect(plates.map((plate) => plate.getAttribute("class")?.split(" ").at(-1))).toEqual([
      "fill-cyan",
      "fill-magenta",
      "fill-yellow",
    ]);
    expect(plates.every((plate) => plate.compareDocumentPosition(container.querySelector("image")!) === 4)).toBe(true);
    expect(container.querySelector("[data-plate]")).not.toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CvPortrait className="w-full" />);

    await expectAccessible(container);
  });
});
