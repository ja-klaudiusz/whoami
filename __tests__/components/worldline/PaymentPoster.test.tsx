import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PaymentPoster } from "@/components/worldline/PaymentPoster";

describe("PaymentPoster", () => {
  it("shows the payment, from the card to the badge that approves it, as a picture assistive technology skips", () => {
    const { container } = render(<PaymentPoster />);
    const steps = [...container.querySelectorAll<SVGElement>("[data-step]")].map(({ dataset }) => dataset.step);

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(steps).toEqual(["card", "chip", "details", "signal", "badge", "approved"]);
  });

  it("makes the mark of approval a path one unit long, so a cursor can trace it", () => {
    const { container } = render(<PaymentPoster />);
    const mark = container.querySelector('[data-step="approved"]');

    expect([mark?.tagName, mark?.getAttribute("pathLength")]).toEqual(["path", "1"]);
  });

  it("draws four lines of details and four waves of the signal", () => {
    const { container } = render(<PaymentPoster />);

    expect(container.querySelectorAll('[data-step="details"] path')).toHaveLength(4);
    expect(container.querySelectorAll('[data-step="signal"] path')).toHaveLength(4);
  });
});
