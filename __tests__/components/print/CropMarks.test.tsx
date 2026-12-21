import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CropMarks } from "@/components/print/CropMarks";

describe("CropMarks", () => {
  it("marks the four corners with empty decorative elements", () => {
    const { container } = render(<CropMarks />);

    const marks = [...container.querySelectorAll("i")];

    expect(marks).toHaveLength(4);
    expect(marks.every((mark) => mark.textContent === "")).toBe(true);
  });
});
