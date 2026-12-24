import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CvPaper } from "@/components/cv/CvPaper";
import { expectAccessible } from "@tests/helpers/axe";

function renderPaper() {
  return render(
    <CvPaper label="Software Engineer" page="Page 01 / 02" author="Jane Doe" proof="FULL STACK">
      <p>Content</p>
    </CvPaper>,
  );
}

describe("CvPaper", () => {
  it("marks itself as a sheet of the CV and sets its content between the rails, with a note beside the inks", () => {
    const { container } = renderPaper();
    const sheet = container.querySelector("[data-cv-page]");

    expect(sheet?.textContent).toBe("Software EngineerPage 01 / 02ContentFULL STACKJane Doe");
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = renderPaper();

    await expectAccessible(container);
  });
});
