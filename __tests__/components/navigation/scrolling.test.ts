import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  chooseScrollBehavior,
  clearRoomBelow,
  findTarget,
  lastSheetId,
  listenForStop,
  makeRoomBelow,
  measurePlace,
  measureSheetInView,
  scrollToPlace,
  show,
} from "@/components/navigation/scrolling";
import { chapters } from "@/config/sheets";

const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
const scrollTo = vi.fn();

/** A list of sheets under a header 80px tall, each sheet 20px apart from the next. */
function addSheets(...ids: string[]) {
  const list = document.createElement("ol");

  for (const id of ids) {
    const sheet = document.createElement("li");

    Object.assign(sheet.style, { scrollMarginTop: "80px", marginBottom: "20px" });
    sheet.id = id;
    list.append(sheet);
  }

  document.body.append(list);

  return list;
}

function sheetOf(id: string) {
  return document.getElementById(id)!;
}

function setHeight(height: number) {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);
}

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal("scrollTo", scrollTo);
  vi.stubGlobal("innerHeight", 768);
});

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  scrollIntoView.mockReset();
  scrollTo.mockReset();
});

describe("findTarget", () => {
  it("finds the sheet of the chapter in the address", () => {
    addSheets("sheet-freelance", "sheet-tridid");

    expect(findTarget("/pl/tridid/")?.id).toBe("sheet-tridid");
  });

  it("finds the name on the cover for the home page", () => {
    const name = document.createElement("h1");

    name.id = "name";
    document.body.append(name);

    expect(findTarget("/pl/")).toBe(name);
  });

  it("finds nothing on a page without the sheet of the address", () => {
    expect(findTarget("/tridid/")).toBeNull();
  });
});

describe("makeRoomBelow", () => {
  it("leaves room for the sheet to stand in the middle of the space under the header", () => {
    const list = addSheets(lastSheetId);

    setHeight(300);
    makeRoomBelow(sheetOf(lastSheetId));

    // Half of what the sheet leaves free under the header, less its own margin.
    expect(list.style.getPropertyValue("--room-below")).toBe(`${(768 - 80 - 300) / 2 - 20}px`);
  });

  it("leaves no room under a sheet taller than the space under the header", () => {
    const list = addSheets(lastSheetId);

    setHeight(700);
    makeRoomBelow(sheetOf(lastSheetId));

    expect(list.style.getPropertyValue("--room-below")).toBe("0px");
  });
});

describe("clearRoomBelow", () => {
  it("gives the list of the sheets back its own bottom padding", () => {
    const list = addSheets(lastSheetId);

    makeRoomBelow(sheetOf(lastSheetId));
    clearRoomBelow(sheetOf(lastSheetId));

    expect(list.style.getPropertyValue("--room-below")).toBe("");
  });
});

describe("show", () => {
  it("shows the home page from its top", () => {
    addSheets("sheet-tridid");

    show("/pl/", sheetOf("sheet-tridid"), "smooth");

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("centers a sheet that fits the space under the header", () => {
    addSheets("sheet-tridid");
    setHeight(768 - 80);

    show("/tridid/", sheetOf("sheet-tridid"), "instant");

    expect(scrollIntoView.mock.contexts).toEqual([sheetOf("sheet-tridid")]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "instant" });
  });

  it("shows a sheet taller than the space under the header from its top", () => {
    addSheets("sheet-tridid");
    setHeight(768 - 79);

    show("/tridid/", sheetOf("sheet-tridid"), "smooth");

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "smooth" });
  });

  it("measures the room under the last sheet before it shows it", () => {
    const list = addSheets("sheet-tridid", lastSheetId);

    setHeight(200);
    show("/education/", sheetOf(lastSheetId), "instant");

    expect(list.style.getPropertyValue("--room-below")).toBe(`${(768 - 80 - 200) / 2 - 20}px`);
    expect(scrollIntoView.mock.contexts).toEqual([sheetOf(lastSheetId)]);
  });

  it("leaves the room under the last sheet alone when it shows another one", () => {
    const list = addSheets("sheet-tridid", lastSheetId);

    show("/tridid/", sheetOf("sheet-tridid"), "instant");

    expect(list.style.getPropertyValue("--room-below")).toBe("");
  });
});

describe("chooseScrollBehavior", () => {
  it.each([
    ["smoothly without", false, "smooth"],
    ["at once with", true, "instant"],
  ])("scrolls %s reduced motion", (_, matches, behavior) => {
    window.matchMedia = vi.fn().mockReturnValue({ matches });

    expect(chooseScrollBehavior()).toBe(behavior);
    expect(window.matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });
});

describe("measurePlace", () => {
  it("tells how far the middle of the space under the header is down the sheet", () => {
    addSheets("sheet-tridid");
    // The middle of the space under the header stands at 80 + (768 - 80) / 2 = 424.
    sheetOf("sheet-tridid").getBoundingClientRect = () => new DOMRect(0, 224, 0, 800);

    expect(measurePlace(sheetOf("sheet-tridid"))).toBe(0.25);
  });

  it("tells a sheet still below the middle by a share under none", () => {
    addSheets("sheet-tridid");
    sheetOf("sheet-tridid").getBoundingClientRect = () => new DOMRect(0, 624, 0, 400);

    expect(measurePlace(sheetOf("sheet-tridid"))).toBe(-0.5);
  });
});

describe("scrollToPlace", () => {
  it("scrolls the place back to the middle of the space under the header, at the height the sheet has now", () => {
    addSheets("sheet-tridid");
    vi.stubGlobal("scrollY", 1000);
    sheetOf("sheet-tridid").getBoundingClientRect = () => new DOMRect(0, 500, 0, 1200);

    scrollToPlace(sheetOf("sheet-tridid"), 0.25, "smooth");

    // A quarter down the sheet stands at 500 + 300 = 800, which is 376 under the middle.
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 1000 + 376, behavior: "smooth" });
  });

  it("measures the room under the last sheet before it scrolls there", () => {
    const list = addSheets(lastSheetId);

    setHeight(200);
    scrollToPlace(sheetOf(lastSheetId), 0.5, "instant");

    expect(list.style.getPropertyValue("--room-below")).toBe(`${(768 - 80 - 200) / 2 - 20}px`);
  });

  it("leaves the room under the last sheet alone when it scrolls to another one", () => {
    const list = addSheets("sheet-tridid", lastSheetId);

    scrollToPlace(sheetOf("sheet-tridid"), 0.5, "instant");

    expect(list.style.getPropertyValue("--room-below")).toBe("");
  });
});

describe("measureSheetInView", () => {
  /** Every sheet, 1000px tall under a header 80px tall, with the page scrolled by the offset. */
  function addSheetsAt(offset: number) {
    addSheets(...chapters.map((chapter) => `sheet-${chapter}`));

    for (const [index, chapter] of chapters.entries()) {
      sheetOf(`sheet-${chapter}`).getBoundingClientRect = () => new DOMRect(0, 1000 * index - offset);
    }
  }

  beforeEach(() => {
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 20000 });
  });

  afterEach(() => {
    Reflect.deleteProperty(document.documentElement, "scrollHeight");
  });

  it("finds the cover while no sheet has passed the middle of the space under the header", () => {
    // The middle of the space under the header stands at 80 + (768 - 80) / 2 = 424.
    addSheetsAt(-425);

    expect(measureSheetInView()).toBe(0);
  });

  it("finds the last sheet whose top has passed the middle of the space under the header", () => {
    addSheetsAt(2000 - 424);

    expect(measureSheetInView()).toBe(3);
  });

  it("finds the last sheet at the bottom of the page", () => {
    addSheetsAt(0);
    vi.stubGlobal("scrollY", 20000 - 768 - 2);

    expect(measureSheetInView()).toBe(chapters.length);
  });

  it("finds nothing on a page without the sheets", () => {
    addSheets(...chapters.slice(1).map((chapter) => `sheet-${chapter}`));

    expect(measureSheetInView()).toBeUndefined();
  });
});

describe("listenForStop", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("hears a stop once the page has stood still for half a second after a scroll", () => {
    const listener = vi.fn();

    listenForStop(listener);
    fireEvent.scroll(document);
    vi.advanceTimersByTime(300);
    fireEvent.scroll(document);
    vi.advanceTimersByTime(499);

    expect(listener).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(listener).toHaveBeenCalledOnce();
  });

  it("waits for the page to stand still, also once the browser tells the end of a scroll", () => {
    const listener = vi.fn();

    listenForStop(listener);
    fireEvent.scroll(document);
    fireEvent(document, new Event("scrollend"));

    expect(listener).not.toHaveBeenCalled();

    vi.advanceTimersByTime(500);

    expect(listener).toHaveBeenCalledOnce();
  });

  it("drops the stop still to come on Back and Forward, and hears the stop of the scroll that follows", () => {
    const listener = vi.fn();

    listenForStop(listener);
    fireEvent.scroll(document);
    fireEvent.popState(window);
    vi.runAllTimers();

    expect(listener).not.toHaveBeenCalled();

    fireEvent.scroll(document);
    vi.advanceTimersByTime(500);

    expect(listener).toHaveBeenCalledOnce();
  });

  it("stops listening, also for a scroll that has not ended yet", () => {
    const listener = vi.fn();
    const stopListening = listenForStop(listener);

    fireEvent.scroll(document);
    stopListening();
    fireEvent.scroll(document);
    vi.runAllTimers();

    expect(listener).not.toHaveBeenCalled();
  });
});
