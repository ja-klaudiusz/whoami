import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createRunner } from "@/assembly/engine/runner";
import type { Scenario } from "@/assembly/scenario";
import { useAssembly } from "@/assembly/useAssembly";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

vi.mock("@/assembly/engine/runner", () => ({ createRunner: vi.fn() }));

const scenario: Scenario = { cursors: {} };
vi.mock("@/hooks/usePrefersReducedMotion", () => ({ usePrefersReducedMotion: vi.fn() }));

const assembly = { measure: vi.fn(), update: vi.fn(), dispose: vi.fn() };
let notifyResize: () => void;
let loadFonts: () => void;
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
  vi.mocked(createRunner).mockReturnValue(assembly);
  vi.mocked(usePrefersReducedMotion).mockReturnValue(false);
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    nextFrame = callback;
    return 7;
  });
  globalThis.ResizeObserver = class {
    constructor(callback: () => void) {
      notifyResize = callback;
    }
    observe() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  const fontsReady = new Promise<void>((resolve) => {
    loadFonts = resolve;
  });
  Object.defineProperty(document, "fonts", { value: { ready: fontsReady }, configurable: true });
});

describe("useAssembly", () => {
  it("follows the scroll position and ignores the overscroll above the page", () => {
    renderAssembly();
    scrollPage(300);

    expect(assembly.update).toHaveBeenLastCalledWith(300, window.innerHeight, false);

    scrollPage(-40);

    expect(assembly.update).toHaveBeenLastCalledWith(0, window.innerHeight, false);
  });

  it.each([
    { source: "the window", resize: () => window.dispatchEvent(new Event("resize")) },
    { source: "the page", resize: () => notifyResize() },
  ])("measures the sheet again in the next frame after $source resizes", ({ resize }) => {
    renderAssembly();
    resize();

    expect(assembly.measure).toHaveBeenCalledTimes(1);

    nextFrame(0);

    expect(assembly.measure).toHaveBeenCalledTimes(2);
  });

  it("measures the sheet again once the fonts have loaded", async () => {
    renderAssembly();
    await act(async () => loadFonts());

    expect(assembly.measure).toHaveBeenCalledTimes(2);
  });

  it("keeps one assembly when the motion preference changes, so a finished sheet never starts over", () => {
    const { rerender } = renderAssembly();
    vi.mocked(usePrefersReducedMotion).mockReturnValue(true);
    rerender();

    expect(createRunner).toHaveBeenCalledTimes(1);
    expect(assembly.update).toHaveBeenLastCalledWith(0, window.innerHeight, true);
  });

  it("stops following the page when it unmounts", async () => {
    const cancel = vi.spyOn(window, "cancelAnimationFrame");
    const { unmount } = renderAssembly();
    unmount();
    scrollPage(300);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab" }));
    await act(async () => loadFonts());

    expect(cancel).toHaveBeenCalled();
    expect(assembly.dispose).toHaveBeenCalled();
    expect(assembly.update).toHaveBeenCalledTimes(1);
    expect(assembly.measure).toHaveBeenCalledTimes(1);
  });
});
