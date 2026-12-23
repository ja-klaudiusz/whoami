import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetAddress, readPlace, returnToPlace } from "@/components/navigation/history";
import { useReturnToPlace } from "@/components/navigation/useReturnToPlace";

vi.mock("@/components/navigation/history", () => ({
  forgetAddress: vi.fn(),
  readPlace: vi.fn(),
  returnToPlace: vi.fn(),
}));
vi.mock("@/components/navigation/scrolling", () => ({ chooseScrollBehavior: () => "smooth" }));

let fontsLoaded: () => Promise<void>;
let sheet: HTMLElement;

// Strict Mode runs each effect twice, as in development.
function renderAt(pathname: string, place?: number) {
  history.replaceState(null, "", pathname);
  vi.mocked(readPlace).mockReturnValue(place);

  return renderHook(useReturnToPlace, { reactStrictMode: true });
}

beforeEach(() => {
  sheet = document.createElement("section");
  document.body.append(sheet);
  vi.mocked(returnToPlace).mockReturnValue(sheet);
  const fonts = Promise.withResolvers<undefined>();

  fontsLoaded = async () => {
    fonts.resolve(undefined);
    await fonts.promise;
  };

  Object.defineProperty(document, "fonts", { configurable: true, value: { ready: fonts.promise } });
});

afterEach(() => {
  document.body.replaceChildren();
  vi.clearAllMocks();
});

describe("useReturnToPlace", () => {
  it("opens a page at the sheet of its address at once, and once more when the fonts are in", async () => {
    renderAt("/tridid/");

    // Once for each run of the effect in Strict Mode.
    expect(vi.mocked(returnToPlace).mock.calls).toEqual([
      ["instant", undefined],
      ["instant", undefined],
    ]);

    await act(fontsLoaded);

    expect(vi.mocked(returnToPlace).mock.calls).toEqual([
      ["instant", undefined],
      ["instant", undefined],
      ["instant", undefined],
      ["instant", undefined],
    ]);
  });

  it("leaves the home page at the top where it opens", async () => {
    renderAt("/pl/");
    await act(fontsLoaded);

    expect(returnToPlace).not.toHaveBeenCalled();
  });

  it("opens the home page at the place of its entry, after a reload or a return", () => {
    renderAt("/pl/", 0.5);

    expect(returnToPlace).toHaveBeenCalledWith("instant", 0.5);
  });

  it("waits for no fonts on a page without the sheet of its address", async () => {
    vi.mocked(returnToPlace).mockReturnValue(undefined);
    renderAt("/tridid/");
    vi.mocked(returnToPlace).mockClear();

    await act(fontsLoaded);

    expect(returnToPlace).not.toHaveBeenCalled();
  });

  it("leaves a visitor who has scrolled away from the sheet before the fonts are in", async () => {
    const box = vi.spyOn(sheet, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 100));

    renderAt("/tridid/");
    vi.mocked(returnToPlace).mockClear();
    box.mockReturnValue(new DOMRect(0, -60));

    await act(fontsLoaded);

    expect(returnToPlace).not.toHaveBeenCalled();
  });

  it("leaves a visitor who has gone to another sheet before the fonts are in", async () => {
    renderAt("/tridid/");
    vi.mocked(returnToPlace).mockClear();
    history.pushState(null, "", "/healook/");

    await act(fontsLoaded);

    expect(returnToPlace).not.toHaveBeenCalled();
  });

  it("forgets the fonts once the sheets are gone", async () => {
    renderAt("/tridid/").unmount();
    vi.mocked(returnToPlace).mockClear();
    sheet.remove();

    await act(fontsLoaded);

    expect(returnToPlace).not.toHaveBeenCalled();
  });

  it("aligns the sheet on Back and Forward regardless of the saved position", () => {
    renderAt("/tridid/", 0.25);
    vi.mocked(returnToPlace).mockClear();
    vi.mocked(forgetAddress).mockClear();

    window.dispatchEvent(new PopStateEvent("popstate"));

    expect(returnToPlace).toHaveBeenCalledExactlyOnceWith("smooth");
    expect(forgetAddress).toHaveBeenCalledOnce();
  });

  it("reads the place kept for the address of the page", () => {
    renderAt("/tridid/", 0.25);

    expect(readPlace).toHaveBeenCalledWith("/tridid/");
    expect(returnToPlace).toHaveBeenCalledWith("instant", 0.25);
  });

  it("keeps the browser from scrolling back by itself, until the page is gone", () => {
    history.scrollRestoration = "auto";
    const { unmount } = renderAt("/tridid/");

    expect(history.scrollRestoration).toBe("manual");

    unmount();
    vi.mocked(returnToPlace).mockClear();
    window.dispatchEvent(new PopStateEvent("popstate"));

    expect(history.scrollRestoration).toBe("auto");
    expect(returnToPlace).not.toHaveBeenCalled();
  });

  it("forgets the addresses asked for once the page is gone, so another page starts afresh", () => {
    const { unmount } = renderAt("/tridid/");

    vi.mocked(forgetAddress).mockClear();
    unmount();

    expect(forgetAddress).toHaveBeenCalledOnce();
  });
});
