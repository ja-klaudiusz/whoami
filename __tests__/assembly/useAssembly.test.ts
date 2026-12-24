import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createRunner } from "@/assembly/engine/runner";
import type { Scenario } from "@/assembly/scenario";
import { useAssembly } from "@/assembly/useAssembly";
import { isReadingMode, useIsReadingMode } from "@/hooks/useReadingMode";

vi.mock("@/assembly/engine/runner", () => ({ createRunner: vi.fn() }));

const scenario: Scenario = { cursors: {} };

vi.mock("@/hooks/useReadingMode", () => ({ isReadingMode: vi.fn(), useIsReadingMode: vi.fn() }));

const runner = { measure: vi.fn(), update: vi.fn(), dispose: vi.fn() };
let notifyResize: () => void;
/** Loads the fonts, and settles once the page has been told. */
let loadFonts: () => Promise<void>;
let nextFrame: FrameRequestCallback;

function scrollPage(scrollY: number) {
  Object.defineProperty(window, "scrollY", { value: scrollY, configurable: true });
  window.dispatchEvent(new Event("scroll"));
}

function renderAssembly() {
  const ref = { current: document.createElement("div") };

  return renderHook(() => useAssembly(ref, scenario));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  vi.mocked(createRunner).mockReturnValue(runner);
  vi.mocked(useIsReadingMode).mockReturnValue(false);
  vi.mocked(isReadingMode).mockReturnValue(false);
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    nextFrame = callback;

    return 7;
  });
  globalThis.ResizeObserver = class {
    constructor(callback: () => void) {
      notifyResize = callback;
    }
    observe = vi.fn();
    disconnect = vi.fn();
  } as unknown as typeof ResizeObserver;
  let resolveFonts: () => void;
  const fontsReady = new Promise<void>((resolve) => {
    resolveFonts = resolve;
  });

  loadFonts = () => {
    resolveFonts();

    return fontsReady;
  };

  Object.defineProperty(document, "fonts", { value: { ready: fontsReady }, configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useAssembly", () => {
  it("measures the sheet at once and sets it up in a task of its own", () => {
    renderAssembly();

    expect(runner.measure).toHaveBeenCalledTimes(1);
    expect(runner.update).not.toHaveBeenCalled();

    vi.runAllTimers();

    expect(runner.update).toHaveBeenCalledExactlyOnceWith(0, window.innerHeight, false);
  });

  it("follows the scroll position and ignores the overscroll above the page", () => {
    renderAssembly();
    scrollPage(300);

    expect(runner.update).toHaveBeenLastCalledWith(300, window.innerHeight, false);

    scrollPage(-40);

    expect(runner.update).toHaveBeenLastCalledWith(0, window.innerHeight, false);
  });

  it.each([
    { source: "the window", resize: () => window.dispatchEvent(new Event("resize")) },
    { source: "the page", resize: () => notifyResize() },
  ])("measures the sheet again in the next frame after $source resizes", ({ resize }) => {
    renderAssembly();
    resize();

    expect(runner.measure).toHaveBeenCalledTimes(1);

    nextFrame(0);

    expect(runner.measure).toHaveBeenCalledTimes(2);
  });

  it("measures the sheet again once the fonts have loaded, and sets it up once", async () => {
    renderAssembly();
    await act(loadFonts);
    vi.runAllTimers();

    expect(runner.measure).toHaveBeenCalledTimes(2);
    expect(runner.update).toHaveBeenCalledTimes(1);
  });

  it("waits for its element", () => {
    renderHook(() => useAssembly({ current: null }, scenario));

    expect(createRunner).not.toHaveBeenCalled();
  });

  it("keeps the sheet assembling when the visitor presses another key than Tab", () => {
    renderAssembly();
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    });

    expect(runner.update).not.toHaveBeenCalledWith(0, window.innerHeight, true);
  });

  it("keeps one assembly when the reading mode changes, so a finished sheet never starts over", () => {
    const { rerender } = renderAssembly();

    vi.mocked(useIsReadingMode).mockReturnValue(true);
    vi.mocked(isReadingMode).mockReturnValue(true);
    rerender();
    vi.runAllTimers();

    expect(createRunner).toHaveBeenCalledTimes(1);
    expect(runner.update).toHaveBeenLastCalledWith(0, window.innerHeight, true);
  });

  it("finishes the sheet in the reading mode from the first pass, while the hook still tells the static page", () => {
    vi.mocked(isReadingMode).mockReturnValue(true);
    renderAssembly();
    vi.runAllTimers();

    expect(runner.update).toHaveBeenCalledExactlyOnceWith(0, window.innerHeight, true);
  });

  it("stops following the page when it unmounts", async () => {
    const cancel = vi.spyOn(window, "cancelAnimationFrame");
    const { unmount } = renderAssembly();

    unmount();
    scrollPage(300);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    await act(loadFonts);
    vi.runAllTimers();

    expect(cancel).toHaveBeenCalled();
    expect(runner.dispose).toHaveBeenCalled();
    expect(runner.update).not.toHaveBeenCalled();
    expect(runner.measure).toHaveBeenCalledTimes(1);
  });
});
