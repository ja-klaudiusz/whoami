import { describe, expect, it, vi } from "vitest";

import { createCrew } from "@/assembly/engine/crew";

const member = () => ({ finish: vi.fn(), wake: vi.fn() });

describe("createCrew", () => {
  it("lets a sheet start when the cursors are free, from where they were last seen", () => {
    const crew = createCrew();
    const cover = member();
    crew.see("design", { x: 10, y: 20, height: 16 });

    expect(crew.mayStart(cover, 0, 0)).toBe(true);
    expect(crew.start(cover, 0, 0)).toEqual(new Map([["design", { x: 10, y: 20 }]]));
  });

  it("keeps a sheet waiting while the cursors work on another, until the visitor scrolls", () => {
    const crew = createCrew();
    const cover = member();
    const sheet = member();
    crew.start(cover, 0, 0);

    expect(crew.mayStart(sheet, 0, 0)).toBe(false);
    expect(crew.mayStart(cover, 0, 0)).toBe(true);
    expect(crew.mayStart(sheet, 40, 0)).toBe(true);
    crew.start(sheet, 40, 0);
    expect(cover.finish).toHaveBeenCalledOnce();
  });

  it("lets a sheet take the cursors when the window shows more of it than of their sheet", () => {
    const crew = createCrew();
    const cover = member();
    const sheet = member();
    crew.start(cover, 500, 40);

    // As much as the cover is not more.
    expect(crew.mayStart(sheet, 500, 40)).toBe(false);
    expect(crew.mayStart(sheet, 500, 600)).toBe(true);
    crew.start(sheet, 500, 600);
    expect(cover.finish).toHaveBeenCalledOnce();
  });

  it("wakes the sheets that wait when the cursors leave the sheet they worked on", () => {
    const crew = createCrew();
    const cover = member();
    const sheet = member();
    crew.start(cover, 0, 0);
    crew.mayStart(sheet, 0, 0);

    crew.leave(cover);

    expect(sheet.wake).toHaveBeenCalledOnce();
    expect(crew.mayStart(sheet, 0, 0)).toBe(true);
  });

  it("no longer wakes a sheet taken off the page", () => {
    const crew = createCrew();
    const cover = member();
    const sheet = member();
    crew.start(cover, 0, 0);
    crew.mayStart(sheet, 0, 0);

    crew.forget(sheet);
    crew.leave(cover);

    expect(sheet.wake).not.toHaveBeenCalled();
  });

  it("forgets a waiting sheet that is finished, and keeps the cursors on their sheet", () => {
    const crew = createCrew();
    const cover = member();
    const sheet = member();
    crew.start(cover, 0, 0);
    crew.mayStart(sheet, 0, 0);

    crew.leave(sheet);
    expect(crew.mayStart(member(), 0, 0)).toBe(false);
    crew.leave(cover);

    expect(sheet.wake).not.toHaveBeenCalled();
  });
});
