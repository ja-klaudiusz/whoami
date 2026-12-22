import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StorefrontPoster } from "@/components/freelance/StorefrontPoster";

describe("StorefrontPoster", () => {
  it("shows the year of the store, as a picture assistive technology skips", () => {
    const { container } = render(<StorefrontPoster year="08" />);

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("text")?.textContent).toBe("08");
  });
});
