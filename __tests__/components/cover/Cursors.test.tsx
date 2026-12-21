import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Cursors } from "@/components/cover/Cursors";

describe("Cursors", () => {
  it("has one cursor per role, hidden from assistive technology", async () => {
    const { container } = render(await Cursors({ locale: "en" }));

    expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
    expect(
      [...container.querySelectorAll("[data-pointer] strong")].map((label) => label.getAttribute("data-label")),
    ).toEqual(["Frontend", "Design", "Architecture", "AI", "QA"]);
  });

  it("gives each cursor a selection frame with a size label", async () => {
    const { container } = render(await Cursors({ locale: "pl" }));

    for (const cursor of container.querySelectorAll("[data-cursor]")) {
      expect(cursor.querySelector("[data-frame] [data-size]")).not.toBeNull();
    }
  });
});
