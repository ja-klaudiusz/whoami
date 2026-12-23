import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { turnEvent } from "@/assembly";
import { TurningChair } from "@/components/tridid/TurningChair";

function renderChair() {
  const { container } = render(
    <TurningChair step={{ "data-step": "model" }} sliderStep={{ "data-step": "rotation" }} label="Rotate the chair" />,
  );
  const slider = screen.getByRole("slider", { name: /^Rotate the chair/ });
  const model = container.querySelector('[data-step="model"]')!;

  const turnBy = (amount: number) => {
    act(() => {
      model.dispatchEvent(new CustomEvent(turnEvent, { detail: amount }));
    });
  };

  return { container, slider, model, turnBy };
}

describe("TurningChair", () => {
  it("draws the chair as a picture assistive technology skips, at rest at its angle", () => {
    const { container, slider } = renderChair();

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll('[data-step="model"] polygon').length).toBeGreaterThan(20);
    expect([slider.getAttribute("min"), slider.getAttribute("max"), (slider as HTMLInputElement).value]).toEqual([
      "-180",
      "180",
      "28",
    ]);
    expect(container.querySelector('[data-step="rotation"]')?.textContent).toContain("28°");
  });

  it("turns as a cursor turns it, from its start to its rest", () => {
    const { container, slider, turnBy } = renderChair();
    const drawing = () => container.querySelector("polygon")?.getAttribute("points");

    turnBy(0);
    expect((slider as HTMLInputElement).value).toBe("-55");
    const start = drawing();

    turnBy(0.5);
    expect((slider as HTMLInputElement).value).toBe("-13");
    expect(drawing()).not.toBe(start);

    turnBy(1);
    expect((slider as HTMLInputElement).value).toBe("28");
  });

  it("turns as the visitor moves the slider, and from then on no longer as a cursor does", () => {
    const { container, slider, turnBy } = renderChair();

    fireEvent.change(slider, { target: { value: "-90" } });
    expect(container.querySelector('[data-step="rotation"]')?.textContent).toContain("-90°");

    turnBy(1);
    expect((slider as HTMLInputElement).value).toBe("-90");
  });
});
