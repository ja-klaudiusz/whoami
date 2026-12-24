import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { lastSheetId } from "@/components/navigation/scrolling";
import { useRoomBelowLastSheet } from "@/components/navigation/useRoomBelowLastSheet";

let resized: () => void;
const observed: Element[] = [];
const disconnect = vi.fn();

/** The list of the sheets with its last sheet, under a header 80px tall. */
function addLastSheet(height: number) {
  const offsetHeight = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(height);
  const list = document.createElement("ol");
  const sheet = document.createElement("li");

  Object.assign(sheet.style, { scrollMarginTop: "80px", marginBottom: "20px" });
  sheet.id = lastSheetId;
  list.append(sheet);
  document.body.append(list);

  return { offsetHeight, room: () => list.style.getPropertyValue("--room-below") };
}

beforeEach(() => {
  observed.length = 0;
  disconnect.mockReset();
  vi.stubGlobal("innerHeight", 768);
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

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useRoomBelowLastSheet", () => {
  it("leaves room for the last sheet to stand in the middle of the space under the header", () => {
    const { room } = addLastSheet(300);

    renderHook(() => useRoomBelowLastSheet());

    expect(observed.map((element) => element.id)).toEqual([lastSheetId]);
    // Half of what the sheet leaves free under the header, less its own margin.
    expect(room()).toBe(`${(768 - 80 - 300) / 2 - 20}px`);
  });

  it("follows the height of the sheet", () => {
    const { offsetHeight, room } = addLastSheet(300);

    renderHook(() => useRoomBelowLastSheet());
    offsetHeight.mockReturnValue(200);
    act(() => resized());

    expect(room()).toBe(`${(768 - 80 - 200) / 2 - 20}px`);
  });

  it("follows the height of the window", () => {
    const { room } = addLastSheet(300);

    renderHook(() => useRoomBelowLastSheet());
    vi.stubGlobal("innerHeight", 1400);
    act(() => void window.dispatchEvent(new Event("resize")));

    expect(room()).toBe(`${(1400 - 80 - 300) / 2 - 20}px`);
  });

  it("gives the list its own padding back once it is gone, and stops following the window", () => {
    const { room } = addLastSheet(300);
    const { unmount } = renderHook(() => useRoomBelowLastSheet());

    unmount();
    window.dispatchEvent(new Event("resize"));

    expect(disconnect).toHaveBeenCalledOnce();
    expect(room()).toBe("");
  });

  it("does nothing on a page without the last sheet", () => {
    renderHook(() => useRoomBelowLastSheet());

    expect(observed).toEqual([]);
  });
});
