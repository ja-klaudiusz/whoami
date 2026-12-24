import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CoverName } from "@/components/cover/CoverName";
import { nameTransformFrom } from "@/components/cover/coverScenario";
import { expectAccessible } from "@tests/helpers/axe";

describe("CoverName", () => {
  it("is a focusable target named by the full name, where the home page leads", () => {
    render(<CoverName name="Klaudiusz Marszałek" />);

    const heading = screen.getByRole("heading", { level: 1, name: "Klaudiusz Marszałek" });

    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(heading.id).toBe("name");
  });

  it("starts from the scale and turn its cursor transforms it from", () => {
    render(<CoverName name="Klaudiusz Marszałek" />);

    const { style } = screen.getByRole("heading");
    const [scale, turn] = nameTransformFrom;

    expect(style.getPropertyValue("--from-scale")).toBe(String(scale));
    expect(style.getPropertyValue("--from-turn")).toBe(`${turn}deg`);
  });

  it("sets each word on its own line, printed again in three hidden ink plates, cyan first", () => {
    render(<CoverName name="Klaudiusz Marszałek" />);

    const heading = screen.getByRole("heading");
    const linesOf = (element: Element) =>
      [...element.querySelectorAll(":scope > span")].map((line) => line.textContent);
    const plates = [...heading.querySelectorAll(":scope > b")];

    expect(linesOf(heading)).toEqual(["Klaudiusz", "Marszałek"]);
    expect(plates.map((plate) => plate.getAttribute("data-step"))).toEqual([
      "name-cyan",
      "name-magenta",
      "name-yellow",
    ]);

    for (const plate of plates) {
      expect(linesOf(plate)).toEqual(["Klaudiusz", "Marszałek"]);
      expect(plate).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CoverName name="Klaudiusz Marszałek" />);

    await expectAccessible(container);
  });
});
