import { fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  clearRoomBelow,
  findTarget,
  followedPath,
  lastSheetId,
  makeRoomBelow,
  show,
} from "@/components/navigation/scrolling";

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

/** The path that a click on the element follows, as the click listener of the page reads it. */
function pathOfClick(target: Document | Element, init?: MouseEventInit) {
  let path: string | undefined;

  const read = (event: Event) => {
    path = followedPath(event as MouseEvent);
    event.preventDefault();
  };

  document.addEventListener("click", read);
  fireEvent.click(target, init);
  document.removeEventListener("click", read);

  return path;
}

function addLink(href: string, target = "") {
  const link = document.createElement("a");

  Object.assign(link, { href, target, textContent: "Link" });
  document.body.append(link);

  return link;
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

    show("/pl/", sheetOf("sheet-tridid"));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "instant" });
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it("centers a sheet that fits the space under the header", () => {
    addSheets("sheet-tridid");
    setHeight(768 - 80);

    show("/tridid/", sheetOf("sheet-tridid"));

    expect(scrollIntoView.mock.contexts).toEqual([sheetOf("sheet-tridid")]);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "center", behavior: "instant" });
  });

  it("shows a sheet taller than the space under the header from its top", () => {
    addSheets("sheet-tridid");
    setHeight(768 - 79);

    show("/tridid/", sheetOf("sheet-tridid"));

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
  });

  it("measures the room under the last sheet before it shows it", () => {
    const list = addSheets("sheet-tridid", lastSheetId);

    setHeight(200);
    show("/education/", sheetOf(lastSheetId));

    expect(list.style.getPropertyValue("--room-below")).toBe(`${(768 - 80 - 200) / 2 - 20}px`);
    expect(scrollIntoView.mock.contexts).toEqual([sheetOf(lastSheetId)]);
  });

  it("leaves the room under the last sheet alone when it shows another one", () => {
    const list = addSheets("sheet-tridid", lastSheetId);

    show("/tridid/", sheetOf("sheet-tridid"));

    expect(list.style.getPropertyValue("--room-below")).toBe("");
  });
});

describe("followedPath", () => {
  it("reads the path of a plain click on a link of the site", () => {
    expect(pathOfClick(addLink("/tridid/"))).toBe("/tridid/");
  });

  it("reads the path of the link around the element clicked", () => {
    const link = addLink("/tridid/");
    const label = document.createElement("span");

    link.append(label);

    expect(pathOfClick(label)).toBe("/tridid/");
  });

  it.each([
    ["the middle button", { button: 1 }],
    ["Meta", { metaKey: true }],
    ["Ctrl", { ctrlKey: true }],
    ["Shift", { shiftKey: true }],
    ["Alt", { altKey: true }],
  ])("leaves a click with %s to the browser", (_, init) => {
    expect(pathOfClick(addLink("/tridid/"), init)).toBeUndefined();
  });

  it("leaves a link to another tab to the browser", () => {
    expect(pathOfClick(addLink("/tridid/", "_blank"))).toBeUndefined();
  });

  it("leaves a link to another site to the browser", () => {
    expect(pathOfClick(addLink("https://example.com/tridid/"))).toBeUndefined();
  });

  it("reads nothing from a click beside the links", () => {
    const text = document.createElement("p");

    document.body.append(text);

    expect(pathOfClick(text)).toBeUndefined();
    expect(pathOfClick(document)).toBeUndefined();
  });
});
