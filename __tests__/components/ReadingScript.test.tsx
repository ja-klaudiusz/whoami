import { afterEach, describe, expect, it, vi } from "vitest";

import { ReadingScript } from "@/components/ReadingScript";
import { readingStorageKey } from "@/config/reading";
import { runHeadScript } from "@tests/helpers/headScript";

/** Runs the script, and tells the mode it sets. */
function runScript() {
  runHeadScript(<ReadingScript />);

  return document.documentElement.dataset.reading;
}

function mockSystem(matches: boolean) {
  vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.reading;
  delete document.documentElement.dataset.atCover;
  window.history.replaceState(null, "", "/");
});

describe("ReadingScript", () => {
  it.each([
    { system: true, mode: "on" },
    { system: false, mode: "off" },
  ])("follows the reduced motion setting of the system ($system) until the visitor chooses", ({ system, mode }) => {
    mockSystem(system);

    expect(runScript()).toBe(mode);
  });

  it.each(["on", "off"])("sets the mode %s the visitor chose", (mode) => {
    mockSystem(mode === "off");
    localStorage.setItem(readingStorageKey, mode);

    expect(runScript()).toBe(mode);
  });

  it("follows the system for a stored value it does not know, or when the storage is blocked", () => {
    mockSystem(true);
    localStorage.setItem(readingStorageKey, "maybe");

    expect(runScript()).toBe("on");

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });

    expect(runScript()).toBe("on");
  });

  it.each(["/", "/pl/"])("marks %s as an address of the cover", (path) => {
    mockSystem(false);
    window.history.replaceState(null, "", path);
    runScript();

    expect(document.documentElement.dataset.atCover).toBe("");
  });

  it("does not mark the address of a sheet", () => {
    mockSystem(false);
    window.history.replaceState(null, "", "/worldline/");
    runScript();

    expect(document.documentElement.dataset.atCover).toBeUndefined();
  });
});
