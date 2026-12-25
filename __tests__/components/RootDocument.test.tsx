import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { RootDocument } from "@/components/RootDocument";
import { consentCardId } from "@/config/analytics";
import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("@/styles/fonts", () => ({
  anton: { variable: "anton-variable" },
  geist: { variable: "geist-variable" },
  geistMono: { variable: "geist-mono-variable" },
}));

const messages = { en, pl } as const;

async function renderDocument(locale: Locale) {
  const markup = renderToStaticMarkup(await RootDocument({ locale, children: <p>Page content</p> }));

  return new DOMParser().parseFromString(markup, "text/html");
}

describe("RootDocument", () => {
  it.each<Locale>(["en", "pl"])("renders the %s document around the page", async (locale) => {
    const page = await renderDocument(locale);

    expect(page.documentElement.lang).toBe(locale);
    expect(page.body.firstElementChild?.outerHTML).toBe("<p>Page content</p>");
  });

  it.each<Locale>(["en", "pl"])("ends every %s page with the card that asks for consent", async (locale) => {
    const card = (await renderDocument(locale)).body.lastElementChild;

    expect(card?.id).toBe(consentCardId);
    expect(card?.getAttribute("popover")).toBe("manual");
    expect(card?.textContent).toContain(messages[locale].Consent.title);
  });

  it("applies the chosen theme and the reading mode before the page", async () => {
    const scripts = [...(await renderDocument("en")).head.querySelectorAll("script")].map(
      ({ textContent }) => textContent,
    );

    expect(scripts).toEqual([expect.stringContaining("dataset.theme"), expect.stringContaining("dataset.reading")]);
  });

  it("exposes every font as a CSS variable on the document", async () => {
    const { classList } = (await renderDocument("en")).documentElement;

    expect([...classList]).toEqual(expect.arrayContaining(["anton-variable", "geist-variable", "geist-mono-variable"]));
  });

  it("keeps the place of the scrollbar, and holds the page still behind a modal dialog", async () => {
    const { classList } = (await renderDocument("en")).documentElement;

    expect([...classList]).toEqual(
      expect.arrayContaining(["has-[dialog:modal]:overflow-hidden", "scrollbar-gutter-stable"]),
    );
  });

  it("sets the page colors and the body font", async () => {
    const { classList } = (await renderDocument("en")).body;

    expect([...classList]).toEqual(expect.arrayContaining(["bg-desk", "text-ink", "font-sans", "text-base/[1.36]"]));
  });
});
