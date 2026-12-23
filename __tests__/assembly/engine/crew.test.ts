import { describe, expect, it, vi } from "vitest";

import { createCrew } from "@/assembly/engine/crew";

/** A sheet from `top` to `bottom` on the page, which knows how much of it a window shows. */
const member = (top = 0, bottom = 0) => ({
  finish: vi.fn(),
  wake: vi.fn(),
  shownPx: (scrollY: number, viewportBottom: number) => Math.min(bottom, viewportBottom) - Math.max(top, scrollY),
});

describe("createCrew", () => {
  it("lets a sheet start when the cursors are free, from where they were last seen", () => {
    const crew = createCrew();
    const cover = member();

    crew.see("design", { x: 10, y: 20, height: 16 });

    expect(crew.mayStart(cover, 0, 800)).toBe(true);
    expect(crew.start(cover)).toEqual(new Map([["design", { x: 10, y: 20 }]]));
  });

  it("keeps a sheet that only peeks into the window waiting while the cursors work on another", () => {
    const crew = createCrew();
    const cover = member(0, 1000);
    const sheet = member(1000, 2000);

    crew.start(cover);

    expect(crew.mayStart(sheet, 300, 1100)).toBe(false);
    expect(crew.mayStart(cover, 300, 1100)).toBe(true);
    // As much of it as of the cover is not more.
    expect(crew.mayStart(sheet, 600, 1400)).toBe(false);
  });

  it("lets a sheet take the cursors when the window shows more of it than of their sheet", () => {
    const crew = createCrew();
    const cover = member(0, 1000);
    const sheet = member(1000, 2000);

    crew.start(cover);

    expect(crew.mayStart(sheet, 700, 1500)).toBe(true);
    crew.start(sheet);
    expect(cover.finish).toHaveBeenCalledOnce();
  });

  it("wakes the sheets that wait when the cursors leave the sheet they worked on", () => {
    const crew = createCrew();
    const cover = member(0, 1000);
    const sheet = member(1000, 2000);

    crew.start(cover);
    crew.mayStart(sheet, 300, 1100);

    crew.leave(cover);

    expect(sheet.wake).toHaveBeenCalledOnce();
    expect(crew.mayStart(sheet, 300, 1100)).toBe(true);
  });

  it("no longer wakes a sheet taken off the page", () => {
    const crew = createCrew();
    const cover = member(0, 1000);
    const sheet = member(1000, 2000);

    crew.start(cover);
    crew.mayStart(sheet, 300, 1100);

    crew.forget(sheet);
    crew.leave(cover);

    expect(sheet.wake).not.toHaveBeenCalled();
  });

  it("forgets a waiting sheet that is finished, and keeps the cursors on their sheet", () => {
    const crew = createCrew();
    const cover = member(0, 1000);
    const sheet = member(1000, 2000);

    crew.start(cover);
    crew.mayStart(sheet, 300, 1100);

    crew.leave(sheet);
    expect(crew.mayStart(member(1000, 2000), 300, 1100)).toBe(false);
    crew.leave(cover);

    expect(sheet.wake).not.toHaveBeenCalled();
  });
});
