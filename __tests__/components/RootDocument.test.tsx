import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { RootDocument } from "@/components/RootDocument";
import type { Locale } from "@/i18n/routing";

vi.mock("@/styles/fonts", () => ({
  anton: { variable: "anton-variable" },
  archivo: { variable: "archivo-variable" },
  plexMono: { variable: "plex-mono-variable" },
}));

function renderDocument(locale: Locale) {
  const markup = renderToStaticMarkup(
    <RootDocument locale={locale}>
      <p>Page content</p>
    </RootDocument>,
  );

  return new DOMParser().parseFromString(markup, "text/html");
}

describe("RootDocument", () => {
  it.each<Locale>(["en", "pl"])("renders the %s document around the page", (locale) => {
    const page = renderDocument(locale);

    expect(page.documentElement.lang).toBe(locale);
    expect(page.body.innerHTML).toBe("<p>Page content</p>");
  });

  it("exposes every font as a CSS variable on the document", () => {
    const { classList } = renderDocument("en").documentElement;

    expect([...classList]).toEqual(["anton-variable", "archivo-variable", "plex-mono-variable"]);
  });

  it("sets the page colors and the body font", () => {
    const { classList } = renderDocument("en").body;

    expect([...classList]).toEqual(expect.arrayContaining(["bg-desk", "text-ink", "font-sans", "text-base/[1.36]"]));
  });
});
