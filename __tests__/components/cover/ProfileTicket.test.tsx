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
        "QualityTesting / Accessibility / Performance",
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

  it("ends with a button to the next section", async () => {
    render(await ProfileTicket({ locale: "pl" }));

    const ticket = screen.getByRole("region", { name: "Profil techniczny" });

    expect(within(ticket).getByRole("button").textContent).toBe("KierunekAI-assisted development");
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await ProfileTicket({ locale }));

    await expectAccessible(container);
  });
});
