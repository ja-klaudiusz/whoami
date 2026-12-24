import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HomePage } from "@/components/HomePage";

type ScrollToSheetProps = Readonly<{ paths: string[] }>;
type LocaleProps = Readonly<{ locale: string }>;

vi.mock("@/components/navigation/ScrollToSheet", () => ({
  ScrollToSheet: ({ paths }: ScrollToSheetProps) => <data value={paths[0]} />,
}));
vi.mock("@/components/SiteHeader", () => ({
  SiteHeader: ({ locale }: LocaleProps) => <header>{locale}</header>,
}));
vi.mock("@/components/cover/Cover", () => ({ Cover: ({ locale }: LocaleProps) => <main>{locale}</main> }));
vi.mock("@/components/Portfolio", () => ({
  Portfolio: ({ locale }: LocaleProps) => <section aria-label="portfolio">{locale}</section>,
}));
vi.mock("@/components/footer/SiteFooter", () => ({
  SiteFooter: ({ locale }: LocaleProps) => <footer>{locale}</footer>,
}));

describe("HomePage", () => {
  it.each(["en", "pl"] as const)(
    "shows the page of the address, the header, the cover, the portfolio and the footer in %s",
    (locale) => {
      const { container } = render(
        <HomePage locale={locale}>
          <p>page</p>
        </HomePage>,
      );

      expect(container.querySelector("p")?.textContent).toBe("page");
      // The scroll knows the addresses of the language, from the cover on.
      expect(container.querySelector("data")?.value).toBe(locale === "en" ? "/" : "/pl/");
      expect(screen.getByRole("banner").textContent).toBe(locale);
      expect(screen.getByRole("main").textContent).toBe(locale);
      expect(screen.getByRole("region", { name: "portfolio" }).textContent).toBe(locale);
      // The footer ends the page, under the last sheet.
      expect(screen.getByRole("contentinfo").textContent).toBe(locale);
      expect(container.lastElementChild).toBe(screen.getByRole("contentinfo"));
    },
  );
});
