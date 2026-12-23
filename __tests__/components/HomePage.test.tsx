import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HomePage } from "@/components/HomePage";

vi.mock("@/components/navigation/ScrollToSheet", () => ({ ScrollToSheet: () => <data value="scroll" /> }));
vi.mock("@/components/SiteHeader", () => ({
  SiteHeader: ({ locale }: { locale: string }) => <header>{locale}</header>,
}));
vi.mock("@/components/cover/Cover", () => ({ Cover: ({ locale }: { locale: string }) => <main>{locale}</main> }));
vi.mock("@/components/Portfolio", () => ({
  Portfolio: ({ locale }: { locale: string }) => <section aria-label="portfolio">{locale}</section>,
}));

describe("HomePage", () => {
  it.each(["en", "pl"] as const)(
    "shows the page of the address, the header, the cover and the portfolio in %s",
    (locale) => {
      const { container } = render(
        <HomePage locale={locale}>
          <p>page</p>
        </HomePage>,
      );

      expect(container.querySelector("p")?.textContent).toBe("page");
      expect(container.querySelector("data")?.value).toBe("scroll");
      expect(screen.getByRole("banner").textContent).toBe(locale);
      expect(screen.getByRole("main").textContent).toBe(locale);
      expect(screen.getByRole("region", { name: "portfolio" }).textContent).toBe(locale);
    },
  );
});
