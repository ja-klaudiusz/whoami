import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CvPage } from "@/components/cv/CvPage";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/components/SiteHeader", () => ({
  SiteHeader: ({ locale }: { locale: string }) => <header>{locale}</header>,
}));

describe("CvPage", () => {
  it.each(["en", "pl"] as const)("shows the header and the title of the CV in %s", async (locale) => {
    render(await CvPage({ locale }));

    expect(screen.getByRole("banner").textContent).toBe(locale);
    expect(screen.getByRole("heading", { level: 1, name: "CV" })).toBeDefined();
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await CvPage({ locale }));

    await expectAccessible(container);
  });
});
