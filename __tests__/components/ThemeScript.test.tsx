import { afterEach, describe, expect, it, vi } from "vitest";

import { ThemeScript } from "@/components/ThemeScript";
import { runHeadScript } from "@tests/helpers/headScript";

const runScript = () => runHeadScript(<ThemeScript />);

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
