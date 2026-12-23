import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

function mockMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  const media = {
    matches,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  };

  window.matchMedia = vi.fn().mockReturnValue(media) as unknown as typeof window.matchMedia;

  return {
    change(next: boolean) {
      media.matches = next;
      listeners.forEach((listener) => listener());
    },
    listeners,
  };
}

function Probe() {
  return String(usePrefersReducedMotion());
}

describe("usePrefersReducedMotion", () => {
  it("assumes full motion in the static page, where there is no visitor yet", () => {
    mockMedia(true);

    expect(renderToString(createElement(Probe))).toBe("false");
  });

  it("reads the setting", () => {
    mockMedia(true);

    expect(renderHook(usePrefersReducedMotion).result.current).toBe(true);
  });

  it("follows a change during the visit and stops listening when unmounted", () => {
    const media = mockMedia(false);
    const { result, unmount } = renderHook(usePrefersReducedMotion);

    act(() => media.change(true));
    expect(result.current).toBe(true);

    unmount();
    expect(media.listeners.size).toBe(0);
  });
});
