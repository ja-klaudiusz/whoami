import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProfileTicket } from "@/components/cover/ProfileTicket";
import { expectAccessible } from "@tests/helpers/axe";

describe("ProfileTicket", () => {
  it.each([
    {
      locale: "en",
      title: "Technical profile",
      facts: [
        "SpecialisationFrontend architecture",
        "FrontendReact / Next.js / TypeScript",
        "BackendNode.js / Serverless",
        "QualityTesting / A11y / Performance",
        "IndustriesFintech / E-commerce",
      ],
    },
    {
      locale: "pl",
      title: "Profil techniczny",
      facts: [
        "SpecjalizacjaArchitektura frontendu",
        "FrontendReact / Next.js / TypeScript",
        "BackendNode.js / Serverless",
        "JakośćTesty / Dostępność / Wydajność",
        "BranżeFintech / E-commerce",
      ],
    },
  ] as const)("lists the profile facts under its title in $locale", async ({ locale, title, facts }) => {
    render(await ProfileTicket({ locale }));

    const ticket = screen.getByRole("region", { name: title });

    expect(ticket.textContent).toContain(facts.join(""));
  });

  it.each([
    { locale: "en", title: "Technical profile", text: "DocumentsCurriculum vitae", href: "/cv/" },
    { locale: "pl", title: "Profil techniczny", text: "DokumentyCurriculum vitae", href: "/pl/cv/" },
  ] as const)("ends with a link to the printable CV in $locale", async ({ locale, title, text, href }) => {
    render(await ProfileTicket({ locale }));

    const link = within(screen.getByRole("region", { name: title })).getByRole("link");

    expect(link.textContent).toBe(text);
    expect(link.getAttribute("href")).toBe(href);
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await ProfileTicket({ locale }));

    await expectAccessible(container);
  });
});
