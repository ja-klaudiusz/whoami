import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HomePage } from "@/components/HomePage";

vi.mock("@/components/SiteHeader", () => ({
  SiteHeader: ({ locale }: { locale: string }) => <header>{locale}</header>,
}));
vi.mock("@/components/cover/Cover", () => ({ Cover: ({ locale }: { locale: string }) => <main>{locale}</main> }));

describe("HomePage", () => {
  it.each(["en", "pl"] as const)("shows the header and the cover in %s", (locale) => {
    render(<HomePage locale={locale} />);

    expect(screen.getByRole("banner").textContent).toBe(locale);
    expect(screen.getByRole("main").textContent).toBe(locale);
  });
});
