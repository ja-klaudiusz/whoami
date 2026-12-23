import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EducationTable } from "@/components/education/EducationTable";

const rows = [
  { period: "2015 — 2017", title: "Computer Science", school: "University · Master’s degree" },
  { period: "2023", title: "Git Master", school: "" },
];

describe("EducationTable", () => {
  it("names itself, with how many lines it has, and names each line by its title", () => {
    render(<EducationTable label="Degrees" rows={rows} />);
    const table = screen.getByRole("table", { name: "Degrees" });

    expect(within(table).getByText("Degrees").textContent).toBe("Degrees02");
    expect(within(table).getByRole("rowheader", { name: /^Computer Science/ }).textContent).toBe(
      "Computer ScienceUniversity · Master’s degree",
    );
    expect(within(table).getByRole("rowheader", { name: "Git Master" })).toBeInTheDocument();
  });

  it("sets the school on the line of the title in a dense table", () => {
    render(<EducationTable label="Training" rows={rows} isDense />);

    expect(screen.getByRole("rowheader", { name: /^Computer Science/ }).textContent).toBe(
      "Computer Science · University · Master’s degree",
    );
  });
});
