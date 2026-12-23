import { act, fireEvent, render, screen, within } from "@testing-library/react";
import Link from "next/link";
import type { MouseEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";

import { ScrollToSheet } from "@/components/navigation/ScrollToSheet";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

let fontsLoaded: () => Promise<void>;
const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
const scrollTo = vi.fn();

/** Keeps the link from leaving the page: the test moves the address itself. */
function stay(event: MouseEvent) {
  event.preventDefault();
}

function Page() {
  return (
    <>
      <h1 id="name" tabIndex={-1}>
        Name
      </h1>
      <section id="sheet-freelance" tabIndex={-1} style={{ scrollMarginTop: "80px" }}>
        <Link href="/tridid/" onClick={stay}>
          Tridid
        </Link>
        <Link href="/" onClick={stay}>
          Home
        </Link>
      </section>
      <section id="sheet-tridid" tabIndex={-1} style={{ scrollMarginTop: "80px" }} />
      <ScrollToSheet />
    </>
  );
}

/** Moves the address, as the router does after a link or as the browser does on Back. */
function goTo(pathname: string) {
  history.replaceState(null, "", pathname);
  navigation.pathname = pathname;
}

// Strict Mode runs each effect twice, as in development.
function renderPage(pathname: string) {
  goTo(pathname);

  return render(<Page />, { reactStrictMode: true });
}

function navigate(view: ReturnType<typeof renderPage>, pathname: string) {
  goTo(pathname);
  view.rerender(<Page />);
}

const shownSheets = () => scrollIntoView.mock.contexts.map((sheet) => (sheet as Element).id);

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal("scrollTo", scrollTo);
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

  it("opens a page at its sheet, centered, and finds it once more when the fonts are in", async () => {
    renderPage("/tridid/");

    expect(shownSheets()).toEqual(["sheet-tridid"]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "instant" });
    expect(document.body).toHaveFocus();

    await act(fontsLoaded);

    expect(shownSheets()).toEqual(["sheet-tridid", "sheet-tridid"]);
  });

  it("leaves a visitor who has scrolled away from the sheet before the fonts are in", async () => {
    const box = vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 100));

    renderPage("/tridid/");
    box.mockReturnValue(new DOMRect(0, -60));

    await act(fontsLoaded);

    expect(shownSheets()).toEqual(["sheet-tridid"]);
  });

  it("shows a sheet taller than the space under the header from its top", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(window.innerHeight - 79);

    renderPage("/tridid/");

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
  });

  it("centers a sheet that fits the space under the header", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(window.innerHeight - 80);

    renderPage("/tridid/");

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "instant" });
  });

  it("leaves a page without the sheet of its address alone", () => {
    goTo("/tridid/");
    render(<ScrollToSheet />);

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("forgets the fonts once the page is gone", async () => {
    renderPage("/freelance/").unmount();
    await act(fontsLoaded);

    expect(scrollIntoView).toHaveBeenCalledOnce();
  });

  it("forgets the fonts once the visitor has gone to another sheet", async () => {
    navigate(renderPage("/freelance/"), "/tridid/");
    await act(fontsLoaded);

    expect(shownSheets()).toEqual(["sheet-freelance", "sheet-tridid"]);
  });

  it("shows the sheet a link leads to and hands it the focus", () => {
    const view = renderPage("/freelance/");

    fireEvent.click(screen.getByRole("link", { name: "Tridid" }));
    navigate(view, "/tridid/");

    expect(shownSheets()).toEqual(["sheet-freelance", "sheet-tridid"]);
    expect(document.activeElement?.id).toBe("sheet-tridid");
  });

  it("shows the top of the cover when a link leads home, and hands the name the focus", () => {
    const view = renderPage("/freelance/");

    fireEvent.click(screen.getByRole("link", { name: "Home" }));
    navigate(view, "/");

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.activeElement?.id).toBe("name");
  });

  it("shows the sheet of Back and Forward, and leaves the focus where it is", () => {
    const view = renderPage("/");

    navigate(view, "/freelance/");
    navigate(view, "/");

    expect(shownSheets()).toEqual(["sheet-freelance"]);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.body).toHaveFocus();
  });

  it("shows the sheet of a link to the address already open, which the router leaves as it is", () => {
    renderPage("/");

    fireEvent.click(screen.getByRole("link", { name: "Home" }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(document.activeElement?.id).toBe("name");
  });

  it("does nothing for a link to the address of a page without its sheet", () => {
    goTo("/");
    render(
      <Link href="/" onClick={stay}>
        Home
      </Link>,
    );
    render(<ScrollToSheet />);

    fireEvent.click(screen.getByRole("link", { name: "Home" }));

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it.each([
    ["with a modifier key", { ctrlKey: true }],
    ["with another button", { button: 1 }],
  ])("leaves a link clicked %s to the browser", (_, init) => {
    const view = renderPage("/freelance/");

    fireEvent.click(screen.getByRole("link", { name: "Tridid" }), init);
    navigate(view, "/tridid/");

    expect(document.body).toHaveFocus();
  });

  it("leaves links to other tabs and sites, and clicks beside links, alone", () => {
    const view = renderPage("/freelance/");

    onTestFinished(() => view.unmount());
    const { container: other } = render(
      <>
        <a href="/tridid/" target="_blank" onClick={stay}>
          Tab
        </a>
        <a href="https://example.com/tridid/" onClick={stay}>
          Site
        </a>
        <p>Text</p>
      </>,
    );

    fireEvent.click(within(other).getByRole("link", { name: "Tab" }));
    fireEvent.click(within(other).getByRole("link", { name: "Site" }));
    fireEvent.click(within(other).getByText("Text"));
    fireEvent.click(document);
    navigate(view, "/tridid/");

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
          <ScrollToSheet />
        </ol>
      );
    }

    function renderLastSheet(height: number, pathname = "/") {
      const offsetHeight = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);

      goTo(pathname);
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
      const { view, offsetHeight, room } = renderLastSheet(300);

      // The observer has not reported the new height yet.
      offsetHeight.mockReturnValue(200);
      goTo("/education/");
      view.rerender(<LastSheet />);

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
