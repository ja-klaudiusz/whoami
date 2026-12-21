import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RegisterMark } from "@/components/print/RegisterMark";
import { expectAccessible } from "@tests/helpers/axe";

describe("RegisterMark", () => {
  it("is hidden from assistive technology and sized by its caller", () => {
    const { container } = render(<RegisterMark className="size-5" />);

    const mark = container.querySelector("svg");

    expect(mark?.getAttribute("aria-hidden")).toBe("true");
    expect(mark?.getAttribute("class")).toBe("size-5");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<RegisterMark />);

    await expectAccessible(container);
  });
});
