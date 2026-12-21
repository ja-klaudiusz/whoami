import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Cover } from "@/components/cover/Cover";
import en from "@/messages/en.json";

vi.mock("@/components/cover/Cursors", () => ({ Cursors: () => <div data-testid="cursors" /> }));
vi.mock("@/hooks/useCoverAssembly", () => ({ useCoverAssembly: () => {} }));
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
    { locale: "en", sheet: "Sheet 01/11 \u00a0—\u00a0 Cover", proof: "Proof 01 \u00a0—\u00a0 C M Y K" },
    { locale: "pl", sheet: "Arkusz 01/11 \u00a0—\u00a0 Okładka", proof: "Próba 01 \u00a0—\u00a0 C M Y K" },
  ] as const)("marks the sheet as the first of the set and its proof in $locale", async ({ locale, sheet, proof }) => {
    render(await Cover({ locale }));

    const text = screen.getByRole("main").textContent;

    expect(text).toContain(sheet);
    expect(text).toContain(proof);
  });

  it("offers the projects and the experience", async () => {
    render(await Cover({ locale: "pl" }));

    expect(screen.getByRole("button", { name: "Projekty" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Doświadczenie" })).toBeTruthy();
  });

  it("includes the profile", async () => {
    render(await Cover({ locale: "pl" }));

    expect(screen.getByRole("region", { name: "profile-pl" })).toBeTruthy();
  });
});
