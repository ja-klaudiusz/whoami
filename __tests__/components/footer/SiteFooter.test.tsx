import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { footerScenario, markInks } from "@/components/footer/footerScenario";
import { SiteFooter } from "@/components/footer/SiteFooter";
import { consentCardId } from "@/config/analytics";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { assembleUntil, expectAssembles } from "@tests/helpers/assemble";
import { expectAccessible } from "@tests/helpers/axe";
import { fakePathGeometry } from "@tests/helpers/geometry";
import { namedSteps } from "@tests/helpers/scenario";

vi.mock("@/assembly/useAssembly", () => ({ useAssembly: vi.fn() }));

fakePathGeometry();

const messages = { en, pl } as const;

async function renderFooter(locale: Locale) {
  const { container } = render(await SiteFooter({ locale }));
  const root = container.querySelector<HTMLElement>("[data-assembly]");

  if (!root) throw new Error("The footer has no assembly root");

  return root;
}

const findMarks = (root: HTMLElement) => [...root.querySelectorAll<SVGElement>("[data-mark]")];

describe("SiteFooter", () => {
  it.each(["en", "pl"] as const)("ends the page with its title, its words and its links in %s", async (locale) => {
    const { Footer, ProfilePage, Cv, Site } = messages[locale];

    await renderFooter(locale);
    const footer = screen.getByRole("contentinfo");
    const getLink = (name: string) => within(footer).getByRole("link", { name: new RegExp(name) });

    expect(within(footer).getByRole("heading", { level: 2, name: Footer.title })).toBeInTheDocument();
    expect(footer).toHaveTextContent(Footer.description);
    expect(getLink(Footer.source)).toHaveAttribute("href", Footer.repository);
    expect(getLink(Footer.linkedin)).toHaveAttribute("href", ProfilePage.links.linkedin);
    expect(getLink(Footer.github)).toHaveAttribute("href", ProfilePage.links.github);
    expect(getLink(Footer.download)).toHaveAttribute("href", Cv.pdf);
    expect(footer).toHaveTextContent(`© ${new Date().getUTCFullYear()} ${Site.name}`);
  });

  it("opens the links out of the site in a new tab, and downloads the CV", async () => {
    await renderFooter("en");
    const [source, linkedin, github, download] = within(screen.getByRole("contentinfo")).getAllByRole("link");

    for (const link of [source, linkedin, github]) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    expect(download).toHaveAttribute("download");
  });

  it.each(["en", "pl"] as const)("opens the cookie settings again in %s", async (locale) => {
    await renderFooter(locale);
    const settings = within(screen.getByRole("contentinfo")).getByRole("button", {
      name: messages[locale].Consent.settings,
    });

    expect(settings).toHaveAttribute("popovertarget", consentCardId);
  });

  it("stays out of print", async () => {
    await renderFooter("en");

    expect(screen.getByRole("contentinfo")).toHaveClass("print:hidden");
  });

  it.each(["en", "pl"] as const)("labels each cursor by its role in %s", async (locale) => {
    const root = await renderFooter(locale);

    expect(
      [...root.querySelectorAll("[data-cursor]")].map((cursor) => [
        cursor.getAttribute("data-cursor"),
        cursor.querySelector("[data-pointer] strong")?.getAttribute("data-label"),
      ]),
    ).toEqual(Object.entries(messages[locale].Cursors));
  });

  it("has one element for every step the scenario names", async () => {
    const root = await renderFooter("en");

    for (const name of namedSteps(footerScenario)) {
      expect(root.querySelectorAll(`[data-step="${name}"]`), name).toHaveLength(1);
    }
  });

  it("shows the mark whole until the cursors start, as before the scripts", async () => {
    const root = await renderFooter("en");

    expect(findMarks(root).map((mark) => mark.dataset.mark)).toEqual([...markInks]);
    for (const mark of findMarks(root)) expect(mark.style.opacity).toBe("");
  });

  it("shows each ink of the mark only as its cursor brings it into place", async () => {
    const root = await renderFooter("en");

    assembleUntil(root, footerScenario, 5.2);

    expect(findMarks(root).map((mark) => Number(mark.style.opacity) > 0)).toEqual([false, false, true]);
  });

  it.each([
    { locale: "en", screen: "wide", isNarrow: false },
    { locale: "pl", screen: "narrow", isNarrow: true },
  ] as const)("assembles from start to finish in $locale on a $screen screen", async ({ locale, isNarrow }) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: isNarrow });
    const root = await renderFooter(locale);

    expectAssembles(root, footerScenario);
    for (const mark of findMarks(root)) expect(mark.style.opacity).toBe("1");
  });

  it.each(["en", "pl"] as const)("has no accessibility violations in %s", async (locale) => {
    await expectAccessible(await renderFooter(locale));
  });
});
