import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCrew } from "@/assembly/engine/crew";
import { createScene, hideSheet, stretchLines } from "@/assembly/engine/scene";
import { createRunner } from "@/assembly/engine/runner";
import type { Scenario } from "@/assembly/scenario";

vi.mock("@/assembly/engine/scene", () => ({
  createScene: vi.fn(),
  hideSheet: vi.fn(),
  stretchLines: vi.fn(),
}));

const scene = { setViewport: vi.fn(), tick: vi.fn(), isFinished: vi.fn(() => false) };
const scenario: Scenario = { cursors: { frontend: [], design: [] } };
// A sheet before that fills the window keeps the cursors from a sheet that shows less.
const fullWindowPx = 800;

/** A sheet the cursors work on, of which the window shows `shownPx`. */
const sheetBefore = (shownPx: (scrollY: number) => number = () => fullWindowPx) => ({
  finish: vi.fn(),
  wake: vi.fn(),
  shownPx,
});

function placeSheet(top: number, bottom: number) {
  const root = document.createElement("div");

  root.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
  document.body.append(root);

  return root;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(createScene).mockReturnValue(scene);
  vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createRunner", () => {
  it("starts the cursors while the sheet is in view", () => {
    const runner = createRunner(placeSheet(0, 600), scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);

    expect(scene.setViewport).toHaveBeenCalledWith(800);
    expect(scene.tick).toHaveBeenCalledWith(0);
    expect(window.requestAnimationFrame).toHaveBeenCalled();
  });

  it("follows the scroll with the scene it has", () => {
    const runner = createRunner(placeSheet(0, 600), scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);
    runner.update(100, 800, false);

    expect(createScene).toHaveBeenCalledTimes(1);
    expect(scene.setViewport).toHaveBeenLastCalledWith(900);
  });

  it("waits while the sheet is below the fold", () => {
    const runner = createRunner(placeSheet(900, 1500), scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);

    expect(createScene).not.toHaveBeenCalled();
  });

  it.each([
    { reason: "motion is reduced", scrollY: 0, still: true },
    { reason: "the sheet was scrolled past", scrollY: 700, still: false },
  ])("finishes the sheet when $reason", ({ scrollY, still }) => {
    const root = placeSheet(0, 600);
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(scrollY, 800, still);

    expect(scene.tick).toHaveBeenCalledWith(0, true);
    expect(root.dataset.ready).toBe("true");
  });

  it("finishes only once", () => {
    const runner = createRunner(placeSheet(0, 600), scenario, createCrew());

    runner.measure();
    runner.update(0, 800, true);
    runner.update(0, 800, true);
    runner.update(0, 800, false);

    expect(scene.tick).toHaveBeenCalledTimes(1);
  });

  it("moves the cursors by the time between frames, at most a short frame, until they stop", () => {
    let nextFrame: FrameRequestCallback = () => {};

    vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => {
      nextFrame = callback;

      return 1;
    });
    vi.spyOn(performance, "now").mockReturnValue(1000);
    const runner = createRunner(placeSheet(0, 600), scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);
    scene.tick.mockReturnValueOnce(true).mockReturnValueOnce(false);
    nextFrame(1016);
    nextFrame(3000);

    expect(scene.tick.mock.calls.slice(1)).toEqual([[0.016], [0.064]]);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(2);
  });

  it("keeps the clocks of the cursors when the sheet is measured again", () => {
    const runner = createRunner(placeSheet(0, 600), scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);
    runner.measure();
    runner.update(0, 800, false);
    const [[, , firstTimes], [, , secondTimes]] = vi.mocked(createScene).mock.calls;

    expect(createScene).toHaveBeenCalledTimes(2);
    expect(secondTimes).toBe(firstTimes);
  });

  it("finishes the sheet once it has gone under the header", () => {
    const root = placeSheet(0, 600);

    vi.spyOn(window, "getComputedStyle").mockReturnValue({
      getPropertyValue: () => "100px",
    } as unknown as CSSStyleDeclaration);
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(550, 800, false);

    expect(root.dataset.ready).toBe("true");
  });

  it("only stretches the lines of a finished sheet when it is measured after the fonts load", () => {
    const root = placeSheet(0, 600);
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, true);
    runner.measure();

    expect(stretchLines).toHaveBeenCalledWith(root, scenario);
    expect(createScene).toHaveBeenCalledTimes(1);
  });

  it("finishes a sheet that shows already instead of hiding it again", () => {
    const root = placeSheet(0, 600);

    root.innerHTML = '<article data-step="paper"></article>';
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);

    expect(scene.tick).toHaveBeenCalledOnce();
    expect(scene.tick).toHaveBeenCalledWith(0, true);
  });

  it("assembles a sheet that waits hidden", () => {
    const root = placeSheet(0, 600);

    root.innerHTML = '<article data-step="paper" style="visibility: hidden"></article>';
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);

    expect(scene.tick).toHaveBeenCalledWith(0);
  });

  it("shows the sheet as it is and reports the error when the scene fails", () => {
    const error = new Error("scene failed");

    vi.mocked(createScene).mockImplementation(() => {
      throw error;
    });
    const report = vi.spyOn(window, "reportError").mockImplementation(() => {});
    const root = placeSheet(0, 600);

    root.innerHTML =
      '<p data-step="bio" style="clip-path: inset(100%)"></p><button inert></button><a href="#top" data-checking></a>';
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);
    runner.update(0, 800, false);

    expect(report).toHaveBeenCalledExactlyOnceWith(error);
    expect(root.dataset.ready).toBe("true");
    expect(root.querySelector("[style], [inert], [data-checking]")).toBeNull();
  });

  it("keeps a sheet below the fold hidden until its turn, instead of leaving it to the late reveal", () => {
    const root = placeSheet(900, 1500);

    root.innerHTML = '<article data-step="paper" style="visibility: hidden"></article>';
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);

    expect(hideSheet).toHaveBeenCalledExactlyOnceWith(root);
    expect(root.dataset.ready).toBe("true");
    // The reveal no longer applies, and the sheet assembles once it comes into view.
    root.querySelector("article")!.removeAttribute("style");
    runner.update(300, 800, false);

    expect(hideSheet).toHaveBeenCalledOnce();
    expect(scene.tick).toHaveBeenCalledExactlyOnceWith(0);
  });

  it("leaves a sheet below the fold as it is while motion is reduced", () => {
    const root = placeSheet(900, 1500);
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, true);

    expect(hideSheet).not.toHaveBeenCalled();
    expect(root.dataset.ready).toBe("true");
  });

  it("finishes the sheet when a visitor with the keyboard has reached it", () => {
    const root = placeSheet(0, 600);

    root.innerHTML = '<a href="#top">Top</a>';
    const link = root.querySelector("a")!;

    link.focus();
    vi.spyOn(link, "matches").mockImplementation((selector) => selector === ":focus-visible");
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);

    expect(scene.tick).toHaveBeenCalledExactlyOnceWith(0, true);
  });

  it("keeps assembling a sheet whose control has focus from a click, not from the keyboard", () => {
    const root = placeSheet(0, 600);

    root.innerHTML = '<a href="#top">Top</a>';
    const link = root.querySelector("a")!;

    link.focus();
    // jsdom counts any focus as visible; a click does not show the focus ring in a browser.
    vi.spyOn(link, "matches").mockReturnValue(false);
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);

    expect(scene.tick).toHaveBeenCalledExactlyOnceWith(0);
  });

  it("shows the sheet as it is when a frame fails, and stops working on it", () => {
    let nextFrame: FrameRequestCallback = () => {};

    vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => {
      nextFrame = callback;

      return 1;
    });
    const report = vi.spyOn(window, "reportError").mockImplementation(() => {});
    const root = placeSheet(0, 600);
    const runner = createRunner(root, scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);
    scene.tick.mockImplementationOnce(() => {
      throw new Error("frame failed");
    });
    nextFrame(16);
    runner.measure();

    expect(report).toHaveBeenCalledOnce();
    expect(root.dataset.ready).toBe("true");
    expect(stretchLines).not.toHaveBeenCalled();
  });

  it("waits for the cursors while they work on the sheet before, and starts when they leave it", () => {
    const crew = createCrew();
    const before = sheetBefore();

    crew.start(before);
    const runner = createRunner(placeSheet(0, 600), scenario, crew);

    runner.measure();
    runner.update(0, 800, false);
    expect(createScene).not.toHaveBeenCalled();

    crew.leave(before);

    expect(createScene).toHaveBeenCalledOnce();
    expect(before.finish).not.toHaveBeenCalled();
  });

  it("takes the cursors over when the window shows more of the sheet, and brings the far ones in from above it", () => {
    const crew = createCrew();
    // The sheet before goes up out of the window as the visitor scrolls on.
    const before = sheetBefore((scrollY) => fullWindowPx - scrollY);

    crew.start(before);
    crew.see("design", { x: 5, y: 10 });
    crew.see("frontend", { x: 5, y: 700 });
    const root = placeSheet(0, 1200);
    const runner = createRunner(root, scenario, crew);

    runner.measure();
    runner.update(300, 800, false);

    expect(before.finish).toHaveBeenCalledOnce();
    expect(createScene).toHaveBeenCalledWith(root, scenario, [0, 0], {
      arrivals: new Map([
        ["design", { x: 5, y: 260 }],
        ["frontend", { x: 5, y: 700 }],
      ]),
      see: crew.see,
    });
  });

  it("shows the sheet before finished when the next sheet takes its cursors", () => {
    const frames: FrameRequestCallback[] = [];

    vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => frames.push(callback));
    const crew = createCrew();
    const cover = placeSheet(0, 600);
    const first = createRunner(cover, scenario, crew);
    const second = createRunner(placeSheet(600, 1200), scenario, crew);

    first.measure();
    second.measure();
    first.update(0, 800, false);
    second.update(0, 800, false);
    expect(createScene).toHaveBeenCalledOnce();

    // A peek at the next sheet leaves the cursors where they are; more of it than of the cover takes them.
    second.update(100, 800, false);
    expect(createScene).toHaveBeenCalledOnce();
    second.update(400, 800, false);
    // The frame the sheet before asked for finds it finished.
    scene.tick.mockClear();
    frames[0](16);

    expect(scene.tick).not.toHaveBeenCalled();
    expect(cover.dataset.ready).toBe("true");
    expect(createScene).toHaveBeenCalledTimes(2);
    expect(vi.mocked(createScene).mock.calls[1][3]).toBeDefined();
  });

  it("gives the cursors to the sheet the window shows most, and shows the sheet above finished", () => {
    const crew = createCrew();
    const cover = placeSheet(0, 600);
    const first = createRunner(cover, scenario, crew);
    const second = createRunner(placeSheet(600, 1500), scenario, crew);

    first.measure();
    second.measure();
    // Further down the page at once, as after a reload: 50 px of the cover show, and 750 px of the sheet.
    first.update(550, 800, false);
    second.update(550, 800, false);

    expect(cover.dataset.ready).toBe("true");
    expect(createScene).toHaveBeenCalledTimes(2);
    expect(vi.mocked(createScene).mock.calls[1][3]).toBeDefined();
  });

  it("lets the cursors go once they have left the sheet", () => {
    let nextFrame: FrameRequestCallback = () => {};

    vi.mocked(window.requestAnimationFrame).mockImplementation((callback) => {
      nextFrame = callback;

      return 1;
    });
    const crew = createCrew();
    const runner = createRunner(placeSheet(0, 600), scenario, crew);

    runner.measure();
    runner.update(0, 800, false);
    const next = sheetBefore(() => 0);

    expect(crew.mayStart(next, 0, 800)).toBe(false);
    scene.tick.mockReturnValueOnce(false);
    scene.isFinished.mockReturnValueOnce(true);

    nextFrame(16);

    expect(next.wake).toHaveBeenCalledOnce();
    runner.update(0, 800, false);
    expect(createScene).toHaveBeenCalledOnce();
  });

  it("stops asking for frames when it is disposed", () => {
    const cancel = vi.spyOn(window, "cancelAnimationFrame");
    const runner = createRunner(placeSheet(0, 600), scenario, createCrew());

    runner.measure();
    runner.update(0, 800, false);
    runner.dispose();

    expect(cancel).toHaveBeenCalledWith(1);
  });

  it("stops waiting for the cursors when it is disposed", () => {
    const crew = createCrew();
    const before = sheetBefore();

    crew.start(before);
    const runner = createRunner(placeSheet(0, 600), scenario, crew);

    runner.measure();
    runner.update(0, 800, false);
    runner.dispose();

    crew.leave(before);

    expect(createScene).not.toHaveBeenCalled();
  });

  it("lets the cursors go to the sheet that waits when the scene fails", () => {
    vi.spyOn(window, "reportError").mockImplementation(() => {});
    vi.mocked(createScene).mockImplementationOnce(() => {
      throw new Error("scene failed");
    });
    const crew = createCrew();
    // The sheet before has gone up out of the window, and the next one does not show yet.
    const before = sheetBefore(() => 0);
    const next = sheetBefore(() => 0);

    crew.start(before);
    expect(crew.mayStart(next, 100, 900)).toBe(false);
    const runner = createRunner(placeSheet(0, 1200), scenario, crew);

    runner.measure();
    runner.update(100, 800, false);

    expect(next.wake).toHaveBeenCalledOnce();
  });
});
