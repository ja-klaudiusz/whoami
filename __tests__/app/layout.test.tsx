import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import RootLayout, { metadata } from "@/app/layout";

vi.mock("@/styles/fonts", () => ({
  anton: { variable: "anton-variable" },
  archivo: { variable: "archivo-variable" },
  plexMono: { variable: "plex-mono-variable" },
}));

function renderDocument() {
  const markup = renderToStaticMarkup(
    <RootLayout>
      <p>Page content</p>
    </RootLayout>,
  );

  return new DOMParser().parseFromString(markup, "text/html");
}

describe("RootLayout", () => {
  it("renders the document in English around the page", () => {
    const page = renderDocument();

    expect(page.documentElement.lang).toBe("en");
    expect(page.body.innerHTML).toBe("<p>Page content</p>");
  });

  it("exposes every font as a CSS variable on the document", () => {
    const { classList } = renderDocument().documentElement;

    expect([...classList]).toEqual(["anton-variable", "archivo-variable", "plex-mono-variable"]);
  });

  it("sets the page colors and the body font", () => {
    const { classList } = renderDocument().body;

    expect([...classList]).toEqual(expect.arrayContaining(["bg-desk", "text-ink", "font-sans", "text-base/[1.36]"]));
  });

  it("sets the document title", () => {
    expect(metadata.title).toBe("Klaudiusz Marszałek");
  });
});
