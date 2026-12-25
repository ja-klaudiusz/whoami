import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { RootDocument } from "@/components/RootDocument";
import type { Locale } from "@/i18n/routing";

vi.mock("@/styles/fonts", () => ({
  anton: { variable: "anton-variable" },
  geist: { variable: "geist-variable" },
  geistMono: { variable: "geist-mono-variable" },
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

  it("applies the chosen theme and the reading mode before the page", () => {
    const scripts = [...renderDocument("en").head.querySelectorAll("script")].map(({ textContent }) => textContent);

    expect(scripts).toEqual([expect.stringContaining("dataset.theme"), expect.stringContaining("dataset.reading")]);
  });

  it("exposes every font as a CSS variable on the document", () => {
    const { classList } = renderDocument("en").documentElement;

    expect([...classList]).toEqual(expect.arrayContaining(["anton-variable", "geist-variable", "geist-mono-variable"]));
  });

  it("keeps the place of the scrollbar, and holds the page still behind a modal dialog", () => {
    const { classList } = renderDocument("en").documentElement;

    expect([...classList]).toEqual(
      expect.arrayContaining(["has-[dialog:modal]:overflow-hidden", "scrollbar-gutter-stable"]),
    );
  });

  it("sets the page colors and the body font", () => {
    const { classList } = renderDocument("en").body;

    expect([...classList]).toEqual(expect.arrayContaining(["bg-desk", "text-ink", "font-sans", "text-base/[1.36]"]));
  });
});
