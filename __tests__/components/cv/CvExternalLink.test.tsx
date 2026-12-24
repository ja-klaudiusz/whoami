import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CvExternalLink } from "@/components/cv/CvExternalLink";
import { expectAccessible } from "@tests/helpers/axe";

describe("CvExternalLink", () => {
  it("opens its address in a new tab, without giving the page access to the CV", () => {
    render(<CvExternalLink href="https://example.com/">example.com</CvExternalLink>);
    const link = screen.getByRole("link", { name: "example.com" });

    expect(link).toHaveAttribute("href", "https://example.com/");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CvExternalLink href="https://example.com/">example.com</CvExternalLink>);

    await expectAccessible(container);
  });
});
