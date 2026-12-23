import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EducationDetails } from "@/components/education/EducationDetails";
import { expectAccessible } from "@tests/helpers/axe";

const tables = [
  {
    label: "Degrees",
    rows: [
      { period: "2015 — 2017", title: "Computer Science", school: "University · Master’s degree" },
      { period: "2004 — 2007", title: "Economics", school: "College · Bachelor’s degree" },
    ],
  },
  {
    label: "Training",
    rows: [
      { period: "2026", title: "Claude Developer", school: "Anthropic" },
      { period: "2023", title: "Git Master", school: "" },
    ],
    isDense: true,
  },
];

function renderDetails() {
  return render(<EducationDetails label="Education and training" tables={tables} />);
}

describe("EducationDetails", () => {
  it("opens its panel by its summary, with the plus as a sign the cursors draw", () => {
    const { container } = renderDetails();
    const panel = container.querySelector("details")!;
    const summary = screen.getByText("Education and training").closest("summary")!;

    expect(summary.dataset.step).toBe("tools");
    expect([...summary.querySelectorAll<HTMLElement>("[data-step]")].map(({ dataset }) => dataset.step)).toEqual([
      "details-label",
      "plus-box",
      "plus-across",
      "plus-down",
    ]);
    expect(panel.open).toBe(false);

    fireEvent.click(summary);
    expect(panel.open).toBe(true);
  });

  it("prints the tables open, without the summary", () => {
    const { container } = renderDetails();

    expect(container.querySelector("details")?.classList.contains("print:hidden")).toBe(true);
    expect(container.querySelector(":scope > div.print\\:block")?.querySelectorAll("table")).toHaveLength(2);
  });

  it("can be used by everyone, open", async () => {
    const { container } = renderDetails();

    fireEvent.click(screen.getByText("Education and training"));

    await expectAccessible(container);
  });
});
