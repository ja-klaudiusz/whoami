import { act, renderHook } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useShowSheetOfAddress } from "@/components/navigation/useShowSheetOfAddress";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

let fontsLoaded: () => Promise<void>;
const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
const scrollTo = vi.fn();

/** Moves the address, as the router does after a link or as the browser does on Back. */
function goTo(pathname: string) {
  history.replaceState(null, "", pathname);
  navigation.pathname = pathname;
}

// Strict Mode runs each effect twice, as in development.
function renderAt(pathname: string, followed: string | null = null) {
  const followedRef = createRef<string>();

  followedRef.current = followed;
  goTo(pathname);
  const view = renderHook(() => useShowSheetOfAddress(followedRef), { reactStrictMode: true });

  return { ...view, followedRef };
}

function addTarget(id: string) {
  const target = document.createElement("section");

  Object.assign(target, { id, tabIndex: -1 });
  document.body.append(target);

  return target;
}

const shownSheets = () => scrollIntoView.mock.contexts.map((sheet) => (sheet as Element).id);

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal("scrollTo", scrollTo);
  addTarget("name");
  addTarget("sheet-freelance");
  addTarget("sheet-tridid");
  let resolveFonts: () => void;
  const ready = new Promise<void>((resolve) => {
    resolveFonts = resolve;
  });

  fontsLoaded = () => {
    resolveFonts();

    return ready;
  };

  Object.defineProperty(document, "fonts", { configurable: true, value: { ready } });
});

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  scrollIntoView.mockReset();
  scrollTo.mockReset();
});

describe("useShowSheetOfAddress", () => {
  it("leaves the home page at the top where it opens", async () => {
    renderAt("/pl/");
    await act(fontsLoaded);

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("opens a page at its sheet once, and once more when the fonts are in", async () => {
    renderAt("/tridid/");

    expect(shownSheets()).toEqual(["sheet-tridid"]);
    expect(document.body).toHaveFocus();

    await act(fontsLoaded);

    expect(shownSheets()).toEqual(["sheet-tridid", "sheet-tridid"]);
  });

  it("leaves a visitor who has scrolled away from the sheet before the fonts are in", async () => {
    const box = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 100));

    renderAt("/tridid/");
    box.mockReturnValue(new DOMRect(0, -60));
    await act(fontsLoaded);

    expect(shownSheets()).toEqual(["sheet-tridid"]);
  });

  it("forgets the fonts once the sheet is gone", async () => {
    renderAt("/tridid/");
    document.body.replaceChildren();
    await act(fontsLoaded);

    expect(shownSheets()).toEqual(["sheet-tridid"]);
  });

  it("forgets the fonts once the address has changed", async () => {
    const { rerender } = renderAt("/freelance/");

    goTo("/tridid/");
    rerender();
    await act(fontsLoaded);

    expect(shownSheets()).toEqual(["sheet-freelance", "sheet-tridid"]);
  });

  it("shows the sheet of a followed link, hands it the focus, and forgets the link", () => {
    const { rerender, followedRef } = renderAt("/freelance/");

    followedRef.current = "/tridid/";
    goTo("/tridid/");
    rerender();

    expect(shownSheets()).toEqual(["sheet-freelance", "sheet-tridid"]);
    expect(document.activeElement?.id).toBe("sheet-tridid");
    expect(followedRef.current).toBeNull();
  });

  it("shows the top of the cover when a followed link leads home, and hands the name the focus", () => {
    const { rerender, followedRef } = renderAt("/freelance/");

    followedRef.current = "/";
    goTo("/");
    rerender();

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.activeElement?.id).toBe("name");
  });

  it("shows the sheet of Back and Forward, leaves the focus where it is, and forgets the link", () => {
    const { rerender, followedRef } = renderAt("/freelance/");

    followedRef.current = "/tridid/";
    goTo("/");
    rerender();

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.body).toHaveFocus();
    expect(followedRef.current).toBeNull();
  });

  it("leaves a page without the sheet of its address alone", () => {
    document.body.replaceChildren();
    renderAt("/tridid/", "/tridid/");

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();
  });
});
