import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CoverName } from "@/components/cover/CoverName";
import { expectAccessible } from "@tests/helpers/axe";

describe("CoverName", () => {
  it("is a focusable target named by the full name, where the home page leads", () => {
    render(<CoverName name="Klaudiusz Marszałek" />);

    const heading = screen.getByRole("heading", { level: 1, name: "Klaudiusz Marszałek" });

    expect(heading.getAttribute("tabindex")).toBe("-1");
    expect(heading.id).toBe("name");
  });

  it("sets each word on its own line, printed in three hidden ink plates", () => {
    render(<CoverName name="Klaudiusz Marszałek" />);

    const lines = [...screen.getByRole("heading").children];

    expect(lines.map((line) => line.firstChild?.textContent)).toEqual(["Klaudiusz", "Marszałek"]);

    for (const line of lines) {
      const plates = [...line.querySelectorAll("b")];

      expect(plates.map((plate) => plate.textContent)).toEqual(Array(3).fill(line.firstChild?.textContent));
      expect(plates.every((plate) => plate.getAttribute("aria-hidden") === "true")).toBe(true);
    }
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CoverName name="Klaudiusz Marszałek" />);

    await expectAccessible(container);
  });
});
