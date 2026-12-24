import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CvSection } from "@/components/cv/CvSection";
import { expectAccessible } from "@tests/helpers/axe";

describe("CvSection", () => {
  it("numbers its heading for the eye only and holds its content", () => {
    render(
      <CvSection number={3} title="Projects">
        <p>Content</p>
      </CvSection>,
    );

    const heading = screen.getByRole("heading", { level: 2, name: "Projects" });

    expect(heading.textContent).toBe("03Projects");
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <CvSection number={1} title="Experience">
        <p>Content</p>
      </CvSection>,
    );

    await expectAccessible(container);
  });
});
