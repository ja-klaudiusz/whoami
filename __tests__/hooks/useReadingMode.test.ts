import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/analytics/measuring";
import { readingStorageKey } from "@/config/reading";

vi.mock("@/analytics/measuring", () => ({ trackEvent: vi.fn() }));

type ReadingModeModule = typeof import("@/hooks/useReadingMode");

/** The system setting, which a test can change during the visit. */
function mockSystem(matches: boolean) {
  const media = Object.assign(new EventTarget(), { matches });

  window.matchMedia = vi.fn().mockReturnValue(media);

  return {
    media,
    change(next: boolean) {
      media.matches = next;
      media.dispatchEvent(new Event("change"));
    },
  };
}

// A fresh module for every test, since the mode chosen without storage lasts as long as the page.
let useReadingMode: ReadingModeModule["useReadingMode"];
let useIsReadingMode: ReadingModeModule["useIsReadingMode"];

beforeEach(async () => {
  vi.resetModules();
  ({ useReadingMode, useIsReadingMode } = await import("@/hooks/useReadingMode"));
});

afterEach(() => {
  vi.mocked(trackEvent).mockClear();
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.reading;
});

const renderMode = () => renderHook(() => useReadingMode());

describe("useReadingMode", () => {
  it("reports the mode the visitor chooses, but not the one the system sets", () => {
    mockSystem(true);
    const { result } = renderMode();

    expect(trackEvent).not.toHaveBeenCalled();
    act(() => result.current[1](false));
    expect(trackEvent).toHaveBeenLastCalledWith("reading_mode_change", { reading_mode: "off" });
    act(() => result.current[1](true));
    expect(trackEvent).toHaveBeenLastCalledWith("reading_mode_change", { reading_mode: "on" });
  });

  it("shows the sheets assembling in the static page, where there is no visitor yet", () => {
    mockSystem(true);

    function Probe() {
      return String(useReadingMode()[0]);
    }

    expect(renderToString(createElement(Probe))).toBe("false");
  });

  it.each([
    { system: true, isReading: true, mode: "on" },
    { system: false, isReading: false, mode: "off" },
  ])("follows the reduced motion setting of the system ($system) until the visitor chooses", (expected) => {
    mockSystem(expected.system);

    expect(renderMode().result.current[0]).toBe(expected.isReading);
    expect(document.documentElement.dataset.reading).toBe(expected.mode);
  });

  it("follows a change of the system setting during the visit", () => {
    const system = mockSystem(false);
    const { result } = renderMode();

    act(() => system.change(true));

    expect(result.current[0]).toBe(true);
  });

  it("keeps the mode the visitor chose, also when the system setting changes", () => {
    const system = mockSystem(true);
    const { result } = renderMode();

    act(() => result.current[1](false));
    act(() => system.change(true));

    expect(result.current[0]).toBe(false);
    expect(localStorage.getItem(readingStorageKey)).toBe("off");
    expect(document.documentElement.dataset.reading).toBe("off");
  });

  it("opens in the mode chosen before", () => {
    mockSystem(false);
    localStorage.setItem(readingStorageKey, "on");

    expect(renderMode().result.current[0]).toBe(true);
  });

  it("follows the system for a stored value it does not know", () => {
    mockSystem(false);
    localStorage.setItem(readingStorageKey, "maybe");

    expect(renderMode().result.current[0]).toBe(false);
  });

  it("follows a mode chosen in another tab, and the system once that tab clears the storage", () => {
    mockSystem(false);
    const { result } = renderMode();

    act(() => {
      localStorage.setItem(readingStorageKey, "on");
      window.dispatchEvent(new StorageEvent("storage", { key: readingStorageKey }));
    });

    expect(result.current[0]).toBe(true);

    act(() => {
      localStorage.clear();
      window.dispatchEvent(new StorageEvent("storage", { key: null }));
    });

    expect(result.current[0]).toBe(false);
  });

  it("ignores other keys of the storage", () => {
    mockSystem(false);
    const { result } = renderMode();

    act(() => {
      localStorage.setItem(readingStorageKey, "on");
      window.dispatchEvent(new StorageEvent("storage", { key: "theme" }));
    });

    expect(result.current[0]).toBe(false);
  });

  it("reads the mode again on a return to the page as it was left, but not on a new load", () => {
    mockSystem(false);
    const { result } = renderMode();

    act(() => {
      localStorage.setItem(readingStorageKey, "on");
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: false }));
    });

    expect(result.current[0]).toBe(false);

    act(() => {
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    });

    expect(result.current[0]).toBe(true);
  });

  it("keeps the choice as long as the page when the storage is blocked", () => {
    const system = mockSystem(true);

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
    const { result } = renderMode();

    expect(result.current[0]).toBe(true);

    act(() => result.current[1](false));
    act(() => system.change(true));

    expect(result.current[0]).toBe(false);
  });

  it("tells the sheets the mode the document has, without setting it", () => {
    mockSystem(false);
    document.documentElement.dataset.reading = "on";

    expect(renderHook(() => useIsReadingMode()).result.current).toBe(true);
    expect(document.documentElement.dataset.reading).toBe("on");
  });

  it("follows the changes once for every sheet, until the last one stops listening", () => {
    const system = mockSystem(false);
    const listen = vi.spyOn(system.media, "addEventListener");
    const first = renderHook(() => useIsReadingMode());
    const second = renderHook(() => useIsReadingMode());

    expect(listen).toHaveBeenCalledOnce();

    first.unmount();
    act(() => system.change(true));

    expect(second.result.current).toBe(true);

    second.unmount();
    renderHook(() => useIsReadingMode());

    expect(listen).toHaveBeenCalledTimes(2);
  });

  it("stops listening when unmounted", () => {
    const system = mockSystem(false);
    const { result, unmount } = renderMode();

    unmount();
    system.change(true);

    expect(result.current[0]).toBe(false);
  });
});
