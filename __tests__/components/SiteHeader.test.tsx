import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SiteHeader } from "@/components/SiteHeader";
import { expectAccessible } from "@tests/helpers/axe";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

afterEach(() => {
  navigation.pathname = "/";
});

describe("SiteHeader", () => {
  it("links the brand to the home page of its language", async () => {
    render(await SiteHeader({ locale: "pl" }));

    expect(screen.getByRole("link", { name: "K. MARSZAŁEK" })).toHaveAttribute("href", "/pl/");
  });

  it.each([
    { locale: "en", name: "PL, Polski", href: "/pl/cv/" },
    { locale: "pl", name: "EN, English", href: "/cv/" },
  ] as const)("keeps the page when switching from $locale", async ({ locale, name, href }) => {
    render(await SiteHeader({ locale, href: "/cv" }));

    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
  });

  it.each([
    { locale: "en", pathname: "/education/", name: "PL, Polski", href: "/pl/education/" },
    { locale: "pl", pathname: "/pl/workshops/", name: "EN, English", href: "/workshops/" },
  ] as const)("keeps the sheet open at $pathname when switching language", async ({ locale, pathname, name, href }) => {
    navigation.pathname = pathname;
    render(await SiteHeader({ locale }));

    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
  });

  it("shows the edition", async () => {
    render(await SiteHeader({ locale: "en" }));

    expect(screen.getByRole("banner").textContent).toContain("Developer portfolio / 2026");
  });

  it.each([
    { locale: "en", pathname: "/freelance/", line: "02 / 10 — Freelance" },
    { locale: "pl", pathname: "/pl/workshops/", line: "09 / 10 — Warsztaty" },
  ] as const)("names the sheet open at $pathname in the edition line", async ({ locale, pathname, line }) => {
    navigation.pathname = pathname;
    render(await SiteHeader({ locale }));

    expect(screen.getByRole("banner").textContent).toContain(line);
  });

  it.each([
    { locale: "en", name: "PL, Polski", lang: "pl", href: "/pl/", label: "PL" },
    { locale: "pl", name: "EN, English", lang: "en", href: "/", label: "EN" },
  ] as const)("switches from $locale to the other language", async ({ locale, name, lang, href, label }) => {
    render(await SiteHeader({ locale }));

    const link = screen.getByRole("link", { name });

    expect(link).toHaveAttribute("lang", lang);
    expect(link).toHaveAttribute("href", href);
    expect(link.textContent).toBe(label);
  });

  it.each([
    { locale: "en", name: "Theme: system" },
    { locale: "pl", name: "Motyw: systemowy" },
  ] as const)("has a button that chooses the theme in $locale", async ({ locale, name }) => {
    render(await SiteHeader({ locale }));

    expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });

  it("has a button that opens the chapters", async () => {
    render(await SiteHeader({ locale: "pl" }));

    expect(screen.getByRole("button", { name: "Rozdziały" })).toHaveAttribute("type", "button");
  });

  it.each([
    {
      locale: "en",
      profile: /Profile/,
      href: "/",
      groups: ["Experience", "My projects", "Education and training"],
      tridid: "/tridid/",
    },
    {
      locale: "pl",
      profile: /Profil/,
      href: "/pl/",
      groups: ["Doświadczenie", "Moje projekty", "Wykształcenie i szkolenia"],
      tridid: "/pl/tridid/",
    },
  ] as const)("lists the chapters of $locale under the headings of their kinds", async (expected) => {
    render(await SiteHeader({ locale: expected.locale }));

    const headings = screen.getAllByRole("heading", { level: 3, hidden: true });

    expect(screen.getByRole("link", { name: expected.profile, hidden: true })).toHaveAttribute("href", expected.href);
    expect(headings.map((heading) => heading.textContent)).toEqual(expected.groups);
    expect(screen.getByRole("link", { name: /Tridid/, hidden: true })).toHaveAttribute("href", expected.tridid);
  });

  it.each([
    { locale: "en", name: "Reading mode" },
    { locale: "pl", name: "Tryb czytania" },
  ] as const)("switches the reading mode from the chapters in $locale", async ({ locale, name }) => {
    render(await SiteHeader({ locale }));

    expect(screen.getByRole("button", { name, pressed: false, hidden: true })).toBeInTheDocument();
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await SiteHeader({ locale }));

    await expectAccessible(container);
  });
});
