import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Cursors } from "@/assembly/Cursors";
import { expectAccessible } from "@tests/helpers/axe";

describe("Cursors", () => {
  it("is hidden from assistive technology", () => {
    const { container } = render(<Cursors cursors={[["frontend", "Frontend"]]} />);

    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
  });

  it("gives each cursor a pointer with its label and a selection frame with a size label", () => {
    const { container } = render(
      <Cursors
        cursors={[
          ["frontend", "Frontend"],
          ["qa", "QA"],
        ]}
      />,
    );

    const cursors = [...container.querySelectorAll("[data-cursor]")];

    expect(cursors.map((cursor) => cursor.getAttribute("data-cursor"))).toEqual(["frontend", "qa"]);
    expect(cursors.map((cursor) => cursor.querySelector("[data-pointer] strong")?.getAttribute("data-label"))).toEqual([
      "Frontend",
      "QA",
    ]);
    for (const cursor of cursors) expect(cursor.querySelector("[data-frame] [data-size]")).not.toBeNull();
  });

  it("gives each frame a handle on every side, for a frame that transforms its step", () => {
    const { container } = render(<Cursors cursors={[["design", "Design"]]} />);

    expect(container.querySelectorAll("[data-frame] [data-side]")).toHaveLength(4);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Cursors cursors={[["frontend", "Frontend"]]} />);

    await expectAccessible(container);
  });
});
