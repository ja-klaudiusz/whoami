import { act, renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { trackEvent } from "@/analytics/measuring";
import { viewport } from "@/config/viewport";
import { useTheme } from "@/hooks/useTheme";

vi.mock("@/analytics/measuring", () => ({ trackEvent: vi.fn() }));

const [light, dark] = (viewport.themeColor as { media: string; color: string }[]).map(({ color }) => color);

const root = document.documentElement;
const browserColors = () => [...document.querySelectorAll("meta")].map(({ content }) => content);

function blockStorage() {
  for (const method of ["getItem", "setItem", "removeItem"] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new Error("blocked");
    });
  }
}

beforeEach(() => {
  for (const { media, color } of viewport.themeColor as { media: string; color: string }[]) {
    const meta = document.createElement("meta");

    Object.assign(meta, { name: "theme-color", media, content: color });
    document.head.append(meta);
  }
});

afterEach(() => {
  vi.mocked(trackEvent).mockClear();
  document.head.replaceChildren();
  localStorage.clear();
  delete root.dataset.theme;
});

describe("useTheme", () => {
  it("reports a theme the visitor chooses, but not the one stored before", () => {
    localStorage.setItem("theme", "dark");
    const { result } = renderHook(useTheme);

    expect(trackEvent).not.toHaveBeenCalled();
    act(() => result.current[1]("light"));
    expect(trackEvent).toHaveBeenCalledExactlyOnceWith("theme_change", { theme: "light" });
  });

  it("assumes the system's theme in the static page, where there is no visitor yet", () => {
    root.dataset.theme = "dark";

    expect(renderToString(createElement(() => useTheme()[0]))).toBe("system");
  });

  it("starts with the stored theme, also for the browser's bars", () => {
    localStorage.setItem("theme", "dark");
    const { result } = renderHook(useTheme);

    expect(result.current[0]).toBe("dark");
    expect(root.dataset.theme).toBe("dark");
    expect(browserColors()).toEqual([dark, dark]);
  });

  it("shows and stores a chosen theme, and forgets it for the system's", () => {
    const { result } = renderHook(useTheme);

    act(() => result.current[1]("light"));
    expect(result.current[0]).toBe("light");
    expect(root.dataset.theme).toBe("light");
    expect(localStorage.getItem("theme")).toBe("light");
    expect(browserColors()).toEqual([light, light]);

    act(() => result.current[1]("system"));
    expect(result.current[0]).toBe("system");
    expect(root.dataset.theme).toBeUndefined();
    expect(localStorage.getItem("theme")).toBeNull();
    expect(browserColors()).toEqual([light, dark]);
  });

  it("changes the theme for the visit when storage is blocked", () => {
    blockStorage();
    const { result } = renderHook(useTheme);

    act(() => result.current[1]("dark"));

    expect(result.current[0]).toBe("dark");
  });

  it.each(["theme", null])("follows another tab that changes the stored %s, until unmounted", (key) => {
    const { result, unmount } = renderHook(useTheme);

    localStorage.setItem("theme", "dark");
    act(() => void window.dispatchEvent(new StorageEvent("storage", { key })));
    expect(result.current[0]).toBe("dark");

    unmount();
    localStorage.setItem("theme", "light");
    window.dispatchEvent(new StorageEvent("storage", { key }));
    expect(root.dataset.theme).toBe("dark");
  });

  it("follows a choice made on a later page when the browser goes back to this one", () => {
    const { result } = renderHook(useTheme);
    const showPage = (persisted: boolean) =>
      act(() => void window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted })));

    localStorage.setItem("theme", "dark");
    showPage(false);
    expect(result.current[0]).toBe("system");

    showPage(true);
    expect(result.current[0]).toBe("dark");
  });

  it("ignores other values changed in another tab", () => {
    const { result } = renderHook(useTheme);

    localStorage.setItem("theme", "dark");
    act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "other" })));

    expect(result.current[0]).toBe("system");
  });
});
