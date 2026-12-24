import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CvStudies } from "@/components/cv/CvStudies";
import { expectAccessible } from "@tests/helpers/axe";

const rows = [
  {
    period: "2015 — 2017",
    title: "Computer Science",
    school: "University · Master’s degree",
    focus: "Information systems",
  },
  { period: "2023", title: "Git Master", school: "" },
];

describe("CvStudies", () => {
  it("lists each study under its label, with its period, and its school and specialisation, if any", () => {
    render(<CvStudies label="Degrees" rows={rows} />);
    const items = within(screen.getByRole("list")).getAllByRole("listitem");

    expect(screen.getByRole("heading", { level: 3, name: "Degrees" })).toBeInTheDocument();
    expect(items.map(({ textContent }) => textContent)).toEqual([
      "2015 — 2017Computer ScienceUniversity · Master’s degreeInformation systems",
      "2023Git Master",
    ]);
  });

  it("has no accessibility violations, dense or not", async () => {
    const { container, rerender } = render(<CvStudies label="Degrees" rows={rows} />);

    await expectAccessible(container);

    rerender(<CvStudies label="Training" rows={rows} isDense />);

    await expectAccessible(container);
  });
});
