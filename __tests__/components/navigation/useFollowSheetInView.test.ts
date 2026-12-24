import { fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { followStop } from "@/components/navigation/history";
import { useFollowSheetInView } from "@/components/navigation/useFollowSheetInView";
import { chapters } from "@/config/sheets";

const router = vi.hoisted(() => ({ push: () => undefined }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/components/navigation/history", () => ({ followStop: vi.fn() }));

const paths = ["/", ...chapters.map((chapter) => `/${chapter}/`)];

/** The name on the cover and every sheet, 1000px tall, under a header 80px tall. */
function addSheets() {
  for (const id of ["name", ...chapters.map((chapter) => `sheet-${chapter}`)]) {
    const element = document.createElement("section");

    element.id = id;
    element.style.scrollMarginTop = "80px";
    document.body.append(element);
  }
}

/**
 * Scrolls the page by the offset, the first sheet starting 1000px down the page under the name,
 * and stops.
 */
function scrollBy(offset: number) {
  for (const [index, id] of ["name", ...chapters.map((chapter) => `sheet-${chapter}`)].entries()) {
    const element = document.getElementById(id);

    if (element) element.getBoundingClientRect = () => new DOMRect(0, 1000 * index - offset, 0, 1000);
  }

  standStill();
}

/** The page stands still for half a second after a scroll. */
function standStill() {
  fireEvent.scroll(document);
  vi.advanceTimersByTime(500);
}

/** Scrolls by the offset that brings the top of the sheet to the top of the window. */
const scrollToTopOf = (chapter: (typeof chapters)[number]) => 1000 * (chapters.indexOf(chapter) + 1);

function renderFollow() {
  return renderHook(() => {
    useFollowSheetInView(paths);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("innerHeight", 768);
  // A page that scrolls on well past the sheets in view.
  Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 20000 });
  addSheets();
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  Reflect.deleteProperty(document.documentElement, "scrollHeight");
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("useFollowSheetInView", () => {
  it("follows the sheet in view once the visitor stops, with the place where they stopped", () => {
    renderFollow();
    // The middle of the space under the header stands at 80 + (768 - 80) / 2 = 424.
    scrollBy(scrollToTopOf("tridid") - 100);

    expect(followStop).toHaveBeenCalledExactlyOnceWith(router, "/tridid/", 0.324);
  });

  it("follows the cover while no sheet has passed the middle", () => {
    renderFollow();

    scrollBy(0);

    expect(followStop).toHaveBeenCalledExactlyOnceWith(router, "/", 0.424);
  });

  it("follows the last sheet at the bottom of the page", () => {
    renderFollow();
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 768 });

    scrollBy(scrollToTopOf("tridid"));

    expect(followStop).toHaveBeenCalledWith(router, `/${chapters.at(-1)}/`, expect.any(Number));
  });

  it("follows nothing on a page without the name on the cover", () => {
    document.getElementById("name")?.remove();
    renderFollow();

    scrollBy(0);

    expect(followStop).not.toHaveBeenCalled();
  });

  it("does nothing on a page without the sheets", () => {
    document.body.replaceChildren();
    renderFollow();

    standStill();

    expect(followStop).not.toHaveBeenCalled();
  });

  it("follows nothing while the page has not stood still for half a second", () => {
    renderFollow();

    fireEvent.scroll(document);
    vi.advanceTimersByTime(499);

    expect(followStop).not.toHaveBeenCalled();
  });

  it("stops following once the page is gone", () => {
    renderFollow().unmount();

    scrollBy(scrollToTopOf("tridid"));

    expect(followStop).not.toHaveBeenCalled();
  });
});
