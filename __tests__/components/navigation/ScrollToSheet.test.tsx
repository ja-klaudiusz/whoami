import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { forgetAddress } from "@/components/navigation/history";
import { ScrollToSheet } from "@/components/navigation/ScrollToSheet";
import { chapters } from "@/config/sheets";

const paths = ["/", ...chapters.map((chapter) => `/${chapter}/`)];
const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname: () => location.pathname, useRouter: () => router }));

let fontsLoaded: () => Promise<void>;
const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
const scrollTo = vi.fn();
let isReducedMotion: boolean;

function Page() {
  return (
    <>
      <h1 id="name" tabIndex={-1}>
        Name
      </h1>
      <ol>
        {chapters.map((chapter) => (
          <li key={chapter} id={`sheet-${chapter}`} tabIndex={-1} style={{ scrollMarginTop: "80px" }} />
        ))}
      </ol>
      <ScrollToSheet paths={paths} />
    </>
  );
}

// Strict Mode runs each effect twice, as in development.
function renderPage(pathname: string) {
  history.replaceState(null, "", pathname);

  return render(<Page />, { reactStrictMode: true });
}

/** Steps back or forward to an entry, as the browser does. */
function traverseTo(pathname: string, state: unknown = null) {
  history.replaceState(state, "", pathname);
  act(() => void window.dispatchEvent(new PopStateEvent("popstate", { state })));
}

const shownSheets = () => scrollIntoView.mock.contexts.map((sheet) => (sheet as Element).id);

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal("scrollTo", scrollTo);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  isReducedMotion = false;
  window.matchMedia = vi.fn(() => ({ matches: isReducedMotion }) as MediaQueryList);
  const fonts = Promise.withResolvers<undefined>();

  fontsLoaded = async () => {
    fonts.resolve(undefined);
    await fonts.promise;
  };

  Object.defineProperty(document, "fonts", { configurable: true, value: { ready: fonts.promise } });
});

afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(document.documentElement, "scrollHeight");
  sessionStorage.clear();
  forgetAddress();
  router.push.mockReset();
  router.replace.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  scrollIntoView.mockReset();
  scrollTo.mockReset();
});

describe("ScrollToSheet", () => {
  it("leaves the home page at the top where it opens, and the focus to the visitor", async () => {
    renderPage("/pl/");
    await act(fontsLoaded);

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();
  });

  it("opens a page at its sheet, centered at once, and finds it once more when the fonts are in", async () => {
    renderPage("/tridid/");

    expect(new Set(shownSheets())).toEqual(new Set(["sheet-tridid"]));
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "instant" });
    expect(document.body).toHaveFocus();
    const opened = scrollIntoView.mock.calls.length;

    await act(fontsLoaded);

    expect(scrollIntoView.mock.calls.length).toBe(opened * 2);
  });

  it("shows a sheet taller than the space under the header from its top", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(window.innerHeight - 79);

    renderPage("/tridid/");

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
  });

  it("opens the page where the visitor stopped last at once, after a reload or a return from another page", () => {
    vi.stubGlobal("scrollY", 2000);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 300, 0, 1000));
    sessionStorage.setItem("sheet-place", JSON.stringify({ path: "/tridid/", place: 0.5 }));

    renderPage("/tridid/");

    // Half way down the sheet stands at 300 + 500, which is 376 under the middle of the space
    // under the header, at 80 + (768 - 80) / 2 = 424.
    expect(scrollTo).toHaveBeenCalledWith({ top: 2000 + 376, behavior: "instant" });
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("leaves a page without the sheet of its address alone", () => {
    history.replaceState(null, "", "/tridid/");
    render(<ScrollToSheet paths={paths} />);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("centers the sheet smoothly on traversal even with a saved position and leaves focus alone", () => {
    renderPage("/freelance/");
    scrollIntoView.mockReset();
    sessionStorage.setItem("sheet-place", JSON.stringify({ path: "/tridid/", place: 0.25 }));

    traverseTo("/tridid/");

    expect(shownSheets()).toEqual(["sheet-tridid"]);
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: "center", behavior: "smooth" });
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();
  });

  it("returns at once on Back and Forward for a visitor who asks for reduced motion", () => {
    renderPage("/freelance/");
    isReducedMotion = true;
    scrollIntoView.mockReset();

    traverseTo("/tridid/");

    expect(shownSheets()).toEqual(["sheet-tridid"]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "instant" });
  });

  it("shows the sheet of an entry the visitor never stopped at on Back and Forward", () => {
    renderPage("/freelance/");
    scrollIntoView.mockReset();

    traverseTo("/tridid/");

    expect(shownSheets()).toEqual(["sheet-tridid"]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "smooth" });
    expect(document.body).toHaveFocus();
  });

  it("has the router take the address to the sheet in view once the visitor stops scrolling", () => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      return new DOMRect(0, this.id === "sheet-freelance" ? 0 : 2000, 0, 1000);
    });
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 20000 });
    renderPage("/");
    vi.useFakeTimers();

    fireEvent.scroll(document);
    act(() => void vi.advanceTimersByTime(500));

    // The router renders the page of the address, with its title and metadata.
    expect(router.push).toHaveBeenCalledExactlyOnceWith("/freelance/", { scroll: false });
    expect(JSON.parse(sessionStorage.getItem("sheet-place")!)).toEqual({ path: "/freelance/", place: 0.424 });
    expect(scrollTo).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();
  });

  describe("the room under the last sheet", () => {
    let resized: () => void;
    const observed: Element[] = [];
    const disconnect = vi.fn();

    beforeEach(() => {
      observed.length = 0;
      disconnect.mockReset();
      vi.stubGlobal(
        "ResizeObserver",
        class {
          constructor(callback: () => void) {
            resized = callback;
          }
          observe(element: Element) {
            observed.push(element);
          }
          disconnect = disconnect;
        },
      );
    });

    function LastSheet() {
      return (
        <ol>
          <li id="sheet-education" style={{ scrollMarginTop: "80px", marginBottom: "20px" }} />
          <ScrollToSheet paths={paths} />
        </ol>
      );
    }

    function renderLastSheet(height: number, pathname = "/") {
      const offsetHeight = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);

      history.replaceState(null, "", pathname);
      const view = render(<LastSheet />);
      const list = view.container.querySelector("ol")!;

      return { view, offsetHeight, room: () => list.style.getPropertyValue("--room-below") };
    }

    it("is enough for the last sheet to stand in the middle of the space under the header", () => {
      vi.stubGlobal("innerHeight", 768);
      const { room } = renderLastSheet(300);

      expect(observed.map((element) => element.id)).toEqual(["sheet-education"]);
      // Half of what the sheet leaves free under the header, less its own margin.
      expect(room()).toBe(`${(768 - 80 - 300) / 2 - 20}px`);
    });

    it("follows the height of the sheet and of the window, and is none under a sheet taller than the space", () => {
      vi.stubGlobal("innerHeight", 768);
      const { offsetHeight, room } = renderLastSheet(300);

      offsetHeight.mockReturnValue(700);
      act(() => resized());
      expect(room()).toBe("0px");

      vi.stubGlobal("innerHeight", 1400);
      act(() => void window.dispatchEvent(new Event("resize")));
      expect(room()).toBe(`${(1400 - 80 - 700) / 2 - 20}px`);
    });

    it("is measured again right before the last sheet is shown", () => {
      vi.stubGlobal("innerHeight", 768);
      const { offsetHeight, room } = renderLastSheet(300);

      // The observer has not reported the new height yet.
      offsetHeight.mockReturnValue(200);
      traverseTo("/education/");

      expect(room()).toBe(`${(768 - 80 - 200) / 2 - 20}px`);
      expect(shownSheets()).toEqual(["sheet-education"]);
    });

    it("goes away with the sheets, which stop following the window", () => {
      vi.stubGlobal("innerHeight", 768);
      const { view, room } = renderLastSheet(300);

      view.unmount();
      window.dispatchEvent(new Event("resize"));

      expect(disconnect).toHaveBeenCalled();
      expect(room()).toBe("");
    });
  });
});
