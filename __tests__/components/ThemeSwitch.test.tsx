import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ThemeSwitch } from "@/components/ThemeSwitch";
import { expectAccessible } from "@tests/helpers/axe";

const labels = { system: "Theme: system", dark: "Theme: dark", light: "Theme: light" };

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

describe("ThemeSwitch", () => {
  it("goes from the system's theme through dark and light back to it, and names the chosen one", () => {
    render(<ThemeSwitch labels={labels} />);
    const button = screen.getByRole("button");

    const names = [button.getAttribute("aria-label")];

    for (let click = 0; click < 3; click++) {
      fireEvent.click(button);
      names.push(button.getAttribute("aria-label"));
    }

    expect(names).toEqual(["Theme: system", "Theme: dark", "Theme: light", "Theme: system"]);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ThemeSwitch labels={labels} />);

    await expectAccessible(container);
  });
});
