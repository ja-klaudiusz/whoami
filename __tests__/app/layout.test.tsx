import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import RootLayout, { metadata } from "@/app/layout";

describe("RootLayout", () => {
  it("renders the document", () => {
    const markup = renderToStaticMarkup(
      <RootLayout>
        <p>Page content</p>
      </RootLayout>,
    );

    expect(markup).toContain('<html lang="en"');
    expect(markup).toContain("<body><p>Page content</p></body>");
  });

  it("sets the document title", () => {
    expect(metadata.title).toBe("Klaudiusz Marszałek");
  });
});
