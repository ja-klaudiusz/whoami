import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ReceiptPoster } from "@/components/proxima-pos/ReceiptPoster";

describe("ReceiptPoster", () => {
  it("shows the printer and the ticket it prints, as a picture assistive technology skips", () => {
    const { container } = render(<ReceiptPoster ticket="KITCHEN / 12:45" order="#024" />);
    const steps = [...container.querySelectorAll<SVGElement>("[data-step]")].map(({ dataset }) => dataset.step);

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(steps).toEqual(["printer", "receipt", "kitchen", "order", "barcode"]);
  });

  it("prints the header and the number of the order it is given", () => {
    render(<ReceiptPoster ticket="KITCHEN / 12:45" order="#024" />);

    expect(screen.getByText("KITCHEN / 12:45").closest('[data-step="kitchen"]')).toBeTruthy();
    expect(screen.getByText("#024").getAttribute("data-step")).toBe("order");
  });

  it("sets the barcode in bars of three widths", () => {
    const { container } = render(<ReceiptPoster ticket="" order="" />);
    const widths = [...container.querySelectorAll('[data-step="barcode"] path')].map((bar) =>
      bar.getAttribute("stroke-width"),
    );

    expect(widths).toHaveLength(49);
    expect(new Set(widths)).toEqual(new Set(["1", "2", "3"]));
  });
});
