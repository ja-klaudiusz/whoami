import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HomePage } from "@/components/HomePage";

vi.mock("@/components/ProfilePageJsonLd", () => ({
  ProfilePageJsonLd: ({ locale }: { locale: string }) => <data value={locale} />,
}));
vi.mock("@/components/SiteHeader", () => ({
  SiteHeader: ({ locale }: { locale: string }) => <header>{locale}</header>,
}));
vi.mock("@/components/cover/Cover", () => ({ Cover: ({ locale }: { locale: string }) => <main>{locale}</main> }));

describe("HomePage", () => {
  it.each(["en", "pl"] as const)("shows the header and the cover in %s, with their structured data", (locale) => {
    const { container } = render(<HomePage locale={locale} />);

    expect(container.querySelector("data")?.value).toBe(locale);
    expect(screen.getByRole("banner").textContent).toBe(locale);
    expect(screen.getByRole("main").textContent).toBe(locale);
  });
});
