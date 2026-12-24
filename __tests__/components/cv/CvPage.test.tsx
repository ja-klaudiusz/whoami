import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CvPage } from "@/components/cv/CvPage";
import { siteUrl } from "@/config/site";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectAccessible } from "@tests/helpers/axe";

vi.mock("@/components/SiteHeader", () => ({
  SiteHeader: ({ locale, href }: { locale: string; href: string }) => (
    <header>
      {locale} {href}
    </header>
  ),
}));

const catalogs = { en, pl } as const;
const locales = ["en", "pl"] as const;

describe("CvPage", () => {
  it.each(locales)("shows the header, which switches to the other CV, and the name in %s", async (locale) => {
    render(await CvPage({ locale }));

    expect(screen.getByRole("banner").textContent).toBe(`${locale} /cv`);
    expect(screen.getByRole("heading", { level: 1, name: catalogs[locale].Site.name })).toBeInTheDocument();
  });

  it.each(locales)("lays the CV out on two numbered sheets in %s", async (locale) => {
    const { Cv } = catalogs[locale];
    const { container } = render(await CvPage({ locale }));
    const sheets = container.querySelectorAll<HTMLElement>("[data-cv-page]");

    expect(sheets).toHaveLength(2);
    expect(sheets[0]).toHaveTextContent(Cv.page.replace("{page}", "01"));
    expect(sheets[1]).toHaveTextContent(Cv.page.replace("{page}", "02"));
    expect(screen.getAllByRole("heading", { level: 2 }).map(({ textContent }) => textContent)).toEqual([
      `01${Cv.experience}`,
      `02${Cv.skills}`,
      `03${Cv.projects}`,
      `04${catalogs[locale].Chapters.education.details.label}`,
    ]);
  });

  it.each(locales)("links to the e-mail, the portfolio, LinkedIn and GitHub only in %s", async (locale) => {
    const { Cv, ProfilePage } = catalogs[locale];

    render(await CvPage({ locale }));
    const links = within(screen.getByRole("group", { name: Cv.contact })).getAllByRole("link");

    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      [Cv.email, Cv.emailHref],
      [Cv.website, new URL(locale === "en" ? "/" : "/pl/", siteUrl).href],
      [Cv.networks.linkedin, ProfilePage.links.linkedin],
      [Cv.networks.github, ProfilePage.links.github],
    ]);
  });

  it.each(locales)("tells each job, project and study from the texts in %s", async (locale) => {
    const { Cv, Chapters } = catalogs[locale];

    render(await CvPage({ locale }));

    expect(screen.getByRole("heading", { level: 3, name: /^Worldline/ })).toHaveTextContent(Cv.jobs.worldline.role);
    expect(screen.getByText(Cv.jobs["nowy-styl"].texts[1])).toBeInTheDocument();
    expect(screen.getByText(Cv.jobs.freelance.tools)).toBeInTheDocument();
    expect(screen.getByText(Chapters.tridid.tools)).toBeInTheDocument();
    expect(screen.getByText(Cv.competencies[0].value)).toBeInTheDocument();
    expect(screen.getByText(Chapters.education.details.degrees[1].title)).toBeInTheDocument();
    expect(screen.getByText(Chapters.education.details.courses[0].title)).toBeInTheDocument();
    expect(screen.getByText(Cv.workshop)).toBeInTheDocument();

    const focuses = Chapters.education.details.degrees.flatMap(({ focus }) => focus ?? []);

    // Each is found, or the query throws.
    expect(focuses.map((focus) => screen.getByText(focus))).toHaveLength(1);
  });

  it.each(locales)("ends with the languages and the interests in %s", async (locale) => {
    const { Cv } = catalogs[locale];

    render(await CvPage({ locale }));
    const notes = screen.getByText(Cv.languages).closest("dl")!;

    expect(
      within(notes)
        .getAllByRole("term")
        .map((term) => [term.textContent, term.nextElementSibling?.textContent]),
    ).toEqual([
      [Cv.languages, Cv.languageLevel],
      [Cv.interests, Cv.interestList],
    ]);
  });

  it.each(locales)("links each project to its site, except the one in progress, in %s", async (locale) => {
    const { Chapters } = catalogs[locale];

    render(await CvPage({ locale }));

    for (const project of ["proxima-pos", "rdc-core", "tridid"] as const) {
      expect(screen.getByRole("link", { name: Chapters[project].name })).toHaveAttribute("href", Chapters[project].url);
    }

    expect(screen.queryByRole("link", { name: Chapters.healook.name })).not.toBeInTheDocument();
  });

  it.each(locales)("prints the CV and downloads its PDF in %s", async (locale) => {
    const { Cv } = catalogs[locale];

    render(await CvPage({ locale }));

    expect(screen.getByRole("button", { name: Cv.print })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: Cv.download })).toHaveAttribute("href", Cv.pdf);
    expect(screen.getByRole("link", { name: Cv.download })).toHaveAttribute("download");
  });

  it.each(locales)("has no accessibility violations in %s", async (locale) => {
    const { container } = render(await CvPage({ locale }));

    await expectAccessible(container);
  });
});
