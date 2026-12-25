import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface Config {
  containerId: string | undefined;
}

type DataLayerWindow = Window & { dataLayer?: object[] };

const config = vi.hoisted((): Config => ({ containerId: "GTM-AB12CD" }));

vi.mock("@/config/analytics", () => ({
  get containerId() {
    return config.containerId;
  },
}));

// Each test starts on a page that has not measured yet.
const loadMeasuring = () => import("@/analytics/measuring");

const reload = vi.fn();

/** What the page handed to the container. */
const readDataLayer = () => (window as DataLayerWindow).dataLayer ?? [];

beforeEach(() => {
  vi.resetModules();
  delete (window as DataLayerWindow).dataLayer;
  reload.mockClear();
  vi.stubGlobal("location", { hostname: window.location.hostname, pathname: "/pl/cv/", reload });
});

afterEach(() => {
  vi.unstubAllGlobals();
  config.containerId = "GTM-AB12CD";

  for (const cookie of document.cookie.split("; ")) {
    document.cookie = `${cookie.split("=")[0]}=; Max-Age=0; Path=/`;
  }
});

describe("measuring", () => {
  it("reports nothing before the visitor agrees", async () => {
    const { trackEvent } = await loadMeasuring();

    trackEvent("theme_change", { theme: "dark" });

    expect(readDataLayer()).toEqual([]);
  });

  it("reports what the visitor chooses once they agree", async () => {
    const { startMeasuring, trackEvent } = await loadMeasuring();

    startMeasuring();
    startMeasuring();
    trackEvent("reading_mode_change", { reading_mode: "off" });

    expect(readDataLayer()).toEqual([{ event: "reading_mode_change", reading_mode: "off" }]);
  });

  it("never measures in a build without a container", async () => {
    config.containerId = undefined;
    const { startMeasuring, trackEvent } = await loadMeasuring();

    startMeasuring();
    trackEvent("language_change", { language: "pl" });

    expect(readDataLayer()).toEqual([]);
  });

  it("reports a print of the page, also from the menu of the browser", async () => {
    const { startMeasuring } = await loadMeasuring();

    startMeasuring();
    window.dispatchEvent(new Event("beforeprint"));

    expect(readDataLayer()).toContainEqual({ event: "print", page_path: "/pl/cv/" });
  });

  it("keeps no cookie of analytics without consent, on the address or the domain, and keeps the rest", async () => {
    const { stopMeasuring } = await loadMeasuring();

    document.cookie = "_ga=GA1.1.1; Path=/";
    document.cookie = `_ga_AB12CD=GS1.1.1; Path=/; Domain=${window.location.hostname}`;
    document.cookie = "reading=on; Path=/";

    stopMeasuring();

    expect(document.cookie).toBe("reading=on");
    expect(reload).not.toHaveBeenCalled();
  });

  it("reloads the page once the visitor withdraws, to unload the container", async () => {
    const { startMeasuring, stopMeasuring } = await loadMeasuring();

    startMeasuring();
    stopMeasuring();

    expect(reload).toHaveBeenCalledOnce();
  });
});
