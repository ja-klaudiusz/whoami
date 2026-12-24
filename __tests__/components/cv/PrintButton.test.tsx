import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PrintButton } from "@/components/cv/PrintButton";
import { expectAccessible } from "@tests/helpers/axe";

describe("PrintButton", () => {
  it("prints the page once its fonts have loaded", async () => {
    const fonts = Promise.withResolvers<undefined>();

    Object.defineProperty(document, "fonts", { value: { ready: fonts.promise }, configurable: true });
    const print = vi.spyOn(window, "print").mockReturnValue();

    render(<PrintButton label="Print" className="" />);
    fireEvent.click(screen.getByRole("button", { name: "Print" }));
    await Promise.resolve();

    expect(print).not.toHaveBeenCalled();

    fonts.resolve(undefined);
    await vi.waitFor(() => {
      expect(print).toHaveBeenCalledExactlyOnceWith();
    });
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<PrintButton label="Print" className="" />);

    await expectAccessible(container);
  });
});
