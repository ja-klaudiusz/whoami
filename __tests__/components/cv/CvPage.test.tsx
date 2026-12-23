import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CvPage } from "@/components/cv/CvPage";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/components/SiteHeader", () => ({
  SiteHeader: ({ locale, href }: { locale: string; href: string }) => (
    <header>
      {locale} {href}
    </header>
  ),
}));

describe("CvPage", () => {
  it.each(["en", "pl"] as const)(
    "shows the header, which switches to the other CV, and the title in %s",
    async (locale) => {
      render(await CvPage({ locale }));

      expect(screen.getByRole("banner").textContent).toBe(`${locale} /cv`);
      expect(screen.getByRole("heading", { level: 1, name: "CV" })).toBeInTheDocument();
    },
  );

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await CvPage({ locale }));

    await expectAccessible(container);
  });
});
