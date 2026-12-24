import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Cover } from "@/components/cover/Cover";
import { sheetCount } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { formatSheetNumber } from "@/utils/format";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: vi.fn() }));
vi.mock("@/components/cover/ProfileTicket", () => ({
  ProfileTicket: ({ locale }: { locale: string }) => <section aria-label={`profile-${locale}`} />,
}));

describe("Cover", () => {
  it("puts the cover sheet in the main landmark", async () => {
    render(await Cover({ locale: "en" }));

    const main = screen.getByRole("main");

    expect(main.contains(screen.getByRole("heading", { level: 1, name: "Klaudiusz Marszałek" }))).toBe(true);
    expect(main.textContent).toContain(en.Site.role);
    expect(main.textContent).toContain(en.Site.bio);
  });

  it.each([
    {
      locale: "en",
      sheet: `Sheet 01/${formatSheetNumber(sheetCount)} \u00a0—\u00a0 Cover`,
      proof: "Proof 01 \u00a0—\u00a0 FULL STACK",
    },
    {
      locale: "pl",
      sheet: `Arkusz 01/${formatSheetNumber(sheetCount)} \u00a0—\u00a0 Okładka`,
      proof: "Próba 01 \u00a0—\u00a0 FULL STACK",
    },
  ] as const)("marks the sheet as the first of the set and its proof in $locale", async ({ locale, sheet, proof }) => {
    render(await Cover({ locale }));

    const text = screen.getByRole("main").textContent;

    expect(text).toContain(sheet);
    expect(text).toContain(proof);
  });

  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ] as const)("labels each cursor by its role in $locale", async ({ locale, messages }) => {
    const { container } = render(await Cover({ locale }));

    expect(
      [...container.querySelectorAll("[data-cursor]")].map((cursor) => [
        cursor.getAttribute("data-cursor"),
        cursor.querySelector("[data-pointer] strong")?.getAttribute("data-label"),
      ]),
    ).toEqual(Object.entries(messages.Cursors));
  });

  it.each([
    {
      locale: "en",
      links: [
        ["Experience", "/freelance/"],
        ["My projects", "/tridid/"],
      ],
    },
    {
      locale: "pl",
      links: [
        ["Doświadczenie", "/pl/freelance/"],
        ["Moje projekty", "/pl/tridid/"],
      ],
    },
  ] as const)(
    "leads with the experience, then the projects, to their sheets, in $locale",
    async ({ locale, links }) => {
      render(await Cover({ locale }));

      expect(screen.getAllByRole("link").map((link) => [link.textContent.trim(), link.getAttribute("href")])).toEqual(
        links,
      );
    },
  );

  it("includes the profile", async () => {
    render(await Cover({ locale: "pl" }));

    expect(screen.getByRole("region", { name: "profile-pl" })).toBeInTheDocument();
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await Cover({ locale }));

    await expectAccessible(container);
  });
});
