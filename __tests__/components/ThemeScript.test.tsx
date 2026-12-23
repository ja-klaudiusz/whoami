import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ThemeScript } from "@/components/ThemeScript";

/** Runs the script the way a browser does while it reads the page. */
function runScript() {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(<ThemeScript />), "text/html");

  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- the test runs the inline script as a browser does
  const script = new Function(page.querySelector("script")!.textContent) as () => void;

  script();
}

describe("ThemeScript", () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it.each(["dark", "light"])("applies the stored %s theme", (theme) => {
    localStorage.setItem("theme", theme);
    runScript();

    expect(document.documentElement.dataset.theme).toBe(theme);
  });

  it.each([undefined, "sepia"])("leaves the theme to the system when %s is stored", (value) => {
    if (value) localStorage.setItem("theme", value);
    runScript();

    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  it("leaves the theme to the system when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(runScript).not.toThrow();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});
