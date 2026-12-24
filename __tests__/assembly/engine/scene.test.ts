import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Point } from "@/assembly/engine/actions/action";
import { createScene, hideSheet, stretchLines } from "@/assembly/engine/scene";
import { check, draw, overprint, paste, transform, typeText, type Scenario } from "@/assembly/scenario";

const rect = { x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20 } as DOMRect;

const cursorMarkup = (roles: readonly string[]) =>
  roles
    .map((role) => `<div data-cursor="${role}"><div data-frame><b data-size></b></div><div data-pointer></div></div>`)
    .join("");

// Two cursors at work side by side: one builds the sheet, the other draws a note and checks the
// sheet.
const twoCursors = {
  cursors: {
    frontend: [draw("paper", 0, 1), typeText("title", 1.2, 2.4), draw("more", 2.6, 3.2)],
    design: [draw("note", 1.5, 2.2), check("paper", 2.5, 3)],
  },
  effects: [{ by: "design", step: "note", at: [1.5, 2.2], style: { "--offset": ["10px", "0px"] } }],
  stretchLines: "name",
} as const satisfies Scenario;

// Where a pointer stands, read back from its transform.
function positionOf(pointer: HTMLElement) {
  const [x, y] = pointer.style.transform
    .replace(/^translate3d\(|\)$/g, "")
    .split(",")
    .map(parseFloat);

  return { x, y };
}

// A sheet as small as one step, so every label has to keep inside it.
function renderSheet() {
  document.body.innerHTML = `<div id="root">
    <article data-step="paper">
      <h1 data-step="name"><span>First</span><span>Second</span></h1>
      <p data-step="title">Title</p>
      <p data-step="note">Note</p>
      <button data-step="more">More</button>
    </article>
    ${cursorMarkup(["frontend", "design"])}
  </div>`;
  const root = document.getElementById("root")!;
  const step = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;
  const pointer = (role: string) => root.querySelector<HTMLElement>(`[data-cursor="${role}"] [data-pointer]`)!;

  return { root, step, pointer, times: [0, 0] };
}

beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(rect);
  Range.prototype.getBoundingClientRect = () => rect;
  window.matchMedia = vi.fn().mockReturnValue({ matches: false });
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createScene with two cursors", () => {
  function runScene(seconds: number, bottom = 10_000) {
    const parts = renderSheet();
    const scene = createScene(parts.root, twoCursors, parts.times);

    scene.setViewport(bottom);
    const isRunning = scene.tick(seconds);

    return { ...parts, scene, isRunning };
  }

  it("names a step that is missing from the sheet", () => {
    const { root, step, times } = renderSheet();

    step("title").removeAttribute("data-step");

    expect(() => createScene(root, twoCursors, times)).toThrow('[data-step="title"]');
  });

  it("hides every step until its cursor reaches it", () => {
    const { root, step } = runScene(0);

    expect(step("paper").style.opacity).toBe("0");
    expect(step("note").style.opacity).toBe("0");
    expect(step("title").style.clipPath).toBe("inset(100%)");
    expect(step("more").inert).toBe(true);
    expect(root.dataset.ready).toBe("true");
  });

  it("moves the cursors with time and reports that they still work", () => {
    const { step, pointer, times, isRunning } = runScene(1.3);

    expect(isRunning).toBe(true);
    expect(times).toEqual([1.3, 1.3]);
    expect(step("paper").style.opacity).toBe("1");
    expect(pointer("frontend").style.display).toBe("block");
  });

  it("frames the element a cursor works on and labels the frame", () => {
    const { root } = runScene(2.7);
    const checkFrame = root.querySelector<HTMLElement>('[data-cursor="design"] [data-frame]')!;

    expect(checkFrame.style.display).toBe("block");
    expect(checkFrame.style.opacity).toBe("1");
    expect(checkFrame.querySelector<HTMLElement>("[data-size]")?.dataset.label).toBe("✓ OK");
  });

  it("gives a transform frame handles on its sides, and lets it grow across only", () => {
    const { root, step, times } = renderSheet();
    const transforming: Scenario = { cursors: { frontend: [draw("paper", 0, 0.5), transform("name", 1, 2)] } };

    Object.defineProperty(step("name"), "clientWidth", { value: 200 });
    const scene = createScene(root, transforming, times);
    const frame = root.querySelector<HTMLElement>('[data-cursor="frontend"] [data-frame]')!;

    scene.setViewport(10_000);
    scene.tick(0.25);
    expect(frame.hasAttribute("data-sides")).toBe(false);
    scene.tick(0.75);
    expect(frame.hasAttribute("data-sides")).toBe(true);
    expect([frame.style.width, frame.style.height]).toEqual(["50px", "20px"]);
  });

  it("turns a frame with its step about its top left corner, and labels it by the progress", () => {
    const { root, step, times } = renderSheet();
    const turning: Scenario = {
      cursors: { frontend: [draw("paper", 0, 0.5), transform("name", 1, 2)] },
      steps: { name: { transformFrom: [1, -10] } },
    };

    Object.defineProperty(step("name"), "clientWidth", { value: 100 });
    const scene = createScene(root, turning, times);
    const frame = root.querySelector<HTMLElement>('[data-cursor="frontend"] [data-frame]')!;
    const size = frame.querySelector<HTMLElement>("[data-size]")!;

    scene.setViewport(10_000);
    scene.tick(1);
    expect(frame.style.transform).toMatch(/rotate\(-10deg\)$/);
    expect(frame.style.transformOrigin).toBe("0px 0px");
    expect(size.dataset.label).toBe("100 × 20");
    scene.tick(0.5);
    expect(size.dataset.label).toMatch(/°$/);
  });

  it("moves a frame with the step it follows", () => {
    const { root, times } = renderSheet();
    const overprinting: Scenario = {
      cursors: { frontend: [draw("paper", 0, 0.5), overprint("name", 1, 2)] },
      steps: { name: { overprintOffset: [0.5, 1] } },
    };
    const scene = createScene(root, overprinting, times);
    const frame = root.querySelector<HTMLElement>('[data-cursor="frontend"] [data-frame]')!;

    scene.setViewport(10_000);
    scene.tick(1.1);
    expect(frame.style.transform).toBe("translate(50px, 20px) rotate(0deg)");
    scene.tick(0.9);
    expect(frame.style.transform).toBe("translate(0px) rotate(0deg)");
  });

  it("marks a typing cursor with the line height and keeps its label inside a small sheet", () => {
    const typing = runScene(1.8).pointer("frontend");

    expect(typing.hasAttribute("data-typing")).toBe(true);
    expect(typing.style.getPropertyValue("--height")).toBe("20px");
    expect(typing.hasAttribute("data-flip")).toBe(true);
    expect(typing.hasAttribute("data-above")).toBe(true);
  });

  it("lets each cursor approach its first step only until shortly before it, while the step is out of view", () => {
    const { step, scene, times } = runScene(3, 5);

    expect(times[0]).toBe(0);
    expect(times[1]).toBeCloseTo(1.1);
    expect(step("title").style.clipPath).toBe("inset(100%)");
    scene.tick(5);
    expect(scene.tick(1)).toBe(false);
  });

  it("keeps a cursor in place while its clock stands still", () => {
    const { scene, pointer } = runScene(1.3);

    pointer("frontend").style.transform = "";
    scene.tick(0);

    // A clock that has not moved writes nothing.
    expect(pointer("frontend").style.transform).toBe("");
    expect(pointer("frontend").style.display).toBe("block");
  });

  it("sends each cursor off to its own side when it is done", () => {
    const { pointer } = runScene(3.3);

    expect(positionOf(pointer("frontend")).x).toBeGreaterThan(100);
    expect(positionOf(pointer("design")).x).toBeLessThan(100);
  });

  it("measures a moved step where it ends, also for a cursor that only checks it", () => {
    const crossed: Scenario = {
      cursors: { frontend: [draw("paper", 0, 1), check("title", 3, 4)], design: [paste("title", 1, 2)] },
    };
    const { root, step, times } = renderSheet();
    const scene = createScene(root, crossed, times);

    scene.setViewport(10_000);
    scene.tick(1.3);
    expect(step("title").style.translate).not.toBe("");
    const translations: string[] = [];

    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (this: Element) {
      if (this === step("title")) translations.push(step("title").style.translate);

      return rect;
    });

    createScene(root, crossed, times);

    expect(translations).not.toEqual([]);
    expect(new Set(translations)).toEqual(new Set([""]));
  });

  it("measures a part of an illustration only as far as the illustration shows it", () => {
    document.body.innerHTML = `<div id="root">
      <article data-step="paper"><svg><g data-step="chair"></g></svg></article>
      ${cursorMarkup(["design"])}
    </div>`;
    const root = document.getElementById("root")!;

    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (this: Element) {
      if (this instanceof SVGSVGElement) return new DOMRect(0, 0, 100, 50);
      if (this instanceof SVGGElement) return new DOMRect(10, 20, 200, 100);

      return rect;
    });
    const scene = createScene(root, { cursors: { design: [draw("paper", 0, 0.5), draw("chair", 1, 2)] } }, [0]);

    scene.setViewport(10_000);
    scene.tick(2);

    const frame = root.querySelector<HTMLElement>("[data-frame]")!;

    expect([frame.style.width, frame.style.height]).toEqual(["90px", "30px"]);
    expect(frame.style.transform).toBe("translate(10px, 20px) rotate(0deg)");
  });

  it("keeps a cursor from running ahead of the cursor it keeps pace with, while that one waits below the window", () => {
    const paced: Scenario = {
      cursors: {
        frontend: [draw("paper", 0, 1), draw("more", 1.2, 1.8)],
        design: [draw("note", 0, 0.5), draw("title", 1.4, 1.9, { keepsPaceWith: "frontend" })],
      },
    };
    const { root, step } = renderSheet();

    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (this: Element) {
      return this === step("more") ? new DOMRect(0, 500, 100, 20) : rect;
    });
    const scene = createScene(root, paced, [0, 0]);

    scene.setViewport(300);
    scene.tick(3);
    expect(step("title").style.opacity).toBe("0");

    scene.setViewport(10_000);
    scene.tick(3);
    expect(step("title").style.opacity).toBe("1");
  });

  it("lets a cursor run on its own when the cursor it keeps pace with skips all its steps on this screen", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const alone: Scenario = {
      cursors: {
        frontend: [draw("note", 0, 1, { wideOnly: true })],
        design: [draw("paper", 0, 1, { keepsPaceWith: "frontend" })],
      },
    };
    const { root, step } = renderSheet();
    const scene = createScene(root, alone, [0, 0]);

    scene.setViewport(10_000);
    scene.tick(3);

    expect(step("paper").style.opacity).toBe("1");
  });

  it("lets a cursor run on its own once the cursor it keeps pace with has left", () => {
    const later: Scenario = {
      cursors: {
        frontend: [draw("paper", 0, 1)],
        design: [draw("note", 0, 0.5), draw("title", 2, 3, { keepsPaceWith: "frontend" })],
      },
    };
    const { root, step } = renderSheet();
    const scene = createScene(root, later, [0, 0]);

    scene.setViewport(10_000);
    for (let frame = 0; frame < 8; frame += 1) scene.tick(0.5);

    expect(step("title").style.opacity).toBe("1");
  });

  it("shows the finished sheet and puts the cursors away", () => {
    const { root, step, times } = renderSheet();

    createScene(root, twoCursors, times).tick(0, true);

    expect(step("title").style.clipPath).toBe("none");
    for (const name of ["paper", "note", "more"]) expect(step(name).style.opacity).toBe("1");
    expect(step("more").inert).toBe(false);
    expect(step("note").style.getPropertyValue("--offset")).toBe("0px");

    for (const part of root.querySelectorAll<HTMLElement>("[data-pointer], [data-frame]")) {
      expect(part.style.display).not.toBe("block");
    }
  });
});

describe("createScene with any scenario", () => {
  it("keeps a summary shut until it is built, and shows it under the pointer while it is checked", () => {
    document.body.innerHTML = `<div id="root">
      <article data-step="paper"><details><summary data-step="more">More</summary></details></article>
      ${cursorMarkup(["frontend"])}
    </div>`;
    const root = document.getElementById("root")!;
    const summary = root.querySelector("summary")!;
    const scene = createScene(root, { cursors: { frontend: [draw("more", 0, 1), check("more", 1.2, 1.8)] } }, [0]);

    scene.setViewport(10_000);

    scene.tick(0.5);
    expect(summary.inert).toBe(true);
    scene.tick(0.6);
    expect(summary.inert).toBe(false);
    scene.tick(0.4);
    expect(summary.hasAttribute("data-checking")).toBe(true);
  });

  // A large sheet, so the cursors stay clear of its edges and only the rules of the scenario move
  // their labels.
  function renderLargeSheet() {
    document.body.innerHTML = `<div id="root">
      <article data-step="paper">
        <p data-step="title">Title</p>
        <i data-dot></i><i data-dot></i>
        <a data-step="more" href="#">More</a>
      </article>
      ${cursorMarkup(["frontend"])}
    </div>`;
    const root = document.getElementById("root")!;

    root.getBoundingClientRect = () => new DOMRect(0, 0, 1000, 1000);
    const step = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;
    const pointer = root.querySelector<HTMLElement>("[data-pointer]")!;

    return { root, step, pointer, times: [0] };
  }

  const scenario: Scenario = {
    cursors: {
      frontend: [draw("paper", 0, 1), typeText("title", 1, 2), draw("more", 2, 3), check("more", 3, 4)],
    },
    steps: {
      paper: { sizeLabel: "none" },
      more: { sizeLabel: "above", enabledAfter: "title", checkCorner: "top-right" },
    },
    effects: [{ by: "frontend", selector: "[data-dot]", at: [1, 2, 3], style: { "--dot": ["0px", "10px", "0px"] } }],
    labels: { flip: [{ cursor: "frontend", after: 3, rightOf: 50 }], above: [{ cursor: "frontend", before: 1 }] },
  };

  function runScene(config: Scenario, seconds: number) {
    const parts = renderLargeSheet();
    const scene = createScene(parts.root, config, parts.times);

    scene.setViewport(10_000);
    scene.tick(seconds);

    return parts;
  }

  it("moves every element of an effect through its keyframes on the clock of its cursor", () => {
    const dots = (seconds: number) =>
      [...runScene(scenario, seconds).root.querySelectorAll<HTMLElement>("[data-dot]")].map((dot) =>
        dot.style.getPropertyValue("--dot"),
      );

    expect(dots(1.5)).toEqual(["5px", "5px"]);
    expect(dots(2)).toEqual(["10px", "10px"]);
    expect(dots(2.5)).toEqual(["5px", "5px"]);
  });

  it("eases an effect along the curve it names", () => {
    const eased: Scenario = {
      ...scenario,
      effects: [{ by: "frontend", step: "title", at: [0, 1], style: { opacity: [0, 1] }, ease: [1, 0, 1, 0] }],
    };

    expect(Number(runScene(eased, 0.5).step("title").style.opacity)).toBeLessThan(0.5);
  });

  it("keeps a control disabled until the step it waits for is done", () => {
    const { root, step, times } = renderLargeSheet();
    const scene = createScene(root, scenario, times);

    scene.setViewport(10_000);
    scene.tick(1.5);

    expect(step("more").inert).toBe(true);
    scene.tick(0.6);
    expect(step("more").inert).toBe(false);
  });

  it("types a text at its pace, as long as the text needs", () => {
    // Five characters, half a second each.
    const paced: Scenario = { cursors: { frontend: [draw("paper", 0, 1), typeText("title", 1, { pace: 0.5 })] } };

    expect(runScene(paced, 3.4).step("title").style.clipPath).toMatch(/^polygon/);
    expect(runScene(paced, 3.6).step("title").style.clipPath).toBe("none");
  });

  it("frames a pasted step only as it lands", () => {
    const pasted: Scenario = { cursors: { frontend: [draw("paper", 0, 1), paste("title", 2, 3)] } };
    const frameAt = (seconds: number) =>
      runScene(pasted, seconds).root.querySelector<HTMLElement>("[data-frame]")!.style.display;

    expect(frameAt(2.5)).toBe("none");
    expect(frameAt(2.6)).toBe("block");
  });

  it("measures a step where it ends, also when the layout changes on its way", () => {
    const pasted: Scenario = { cursors: { frontend: [draw("paper", 0, 1), paste("title", 1, 2)] } };
    const { root, step, times } = runScene(pasted, 1.3);

    expect(step("title").style.translate).not.toBe("");

    createScene(root, pasted, times);

    expect(step("title").style.translate).toBe("");
  });

  it("shows again the steps a hidden sheet waited with, and leaves to the first frame what is still to build", () => {
    const { root, step, times } = renderLargeSheet();

    root.insertAdjacentHTML("beforeend", '<p data-step="caption">Caption</p>');
    hideSheet(root);

    createScene(root, { cursors: { frontend: [draw("paper", 0, 1), typeText("caption", 1, 2)] } }, times).tick(0);

    expect(step("paper").style.opacity).toBe("0");
    expect(step("caption").style.opacity).toBe("");
    expect(step("caption").style.clipPath).toBe("inset(100%)");
  });

  it("keeps the label below the line being typed when the scenario asks, whatever the other rules say", () => {
    const labels = { above: [{ cursor: "frontend" }] } as const;
    const typing = (belowTyping: boolean) => runScene({ ...scenario, labels: { ...labels, belowTyping } }, 1.5).pointer;

    expect(typing(true).hasAttribute("data-below")).toBe(true);
    expect(typing(true).hasAttribute("data-above")).toBe(false);
    expect(typing(false).hasAttribute("data-below")).toBe(false);
    expect(typing(false).hasAttribute("data-above")).toBe(true);
  });

  it("keeps the label below a typed line while the cursor leaves the sheet from it near the bottom", () => {
    const leaving = (config: Scenario, sheetHeight: number) => {
      const { root, pointer, times } = renderLargeSheet();

      root.getBoundingClientRect = () => new DOMRect(0, 0, 1000, sheetHeight);
      const scene = createScene(root, config, times);

      scene.setViewport(10_000);
      scene.tick(2.2);

      return pointer;
    };

    const typed = (belowTyping: boolean): Scenario => ({
      cursors: { frontend: [draw("paper", 0, 1), typeText("title", 1, 2)] },
      labels: { above: [{ cursor: "frontend" }], belowTyping },
    });

    expect(leaving(typed(true), 100).hasAttribute("data-below")).toBe(true);
    expect(leaving(typed(true), 100).hasAttribute("data-typing")).toBe(false);
    expect(leaving(typed(false), 100).hasAttribute("data-below")).toBe(false);
    // Away from the bottom, the rules of the scenario place the label.
    expect(leaving(typed(true), 1000).hasAttribute("data-below")).toBe(false);
    expect(leaving(typed(true), 1000).hasAttribute("data-above")).toBe(true);
    const drawn: Scenario = {
      cursors: { frontend: [draw("paper", 0, 1), draw("title", 1, 2)] },
      labels: { belowTyping: true },
    };

    expect(leaving(drawn, 100).hasAttribute("data-below")).toBe(false);
  });

  it("flies a cursor from the sheet before to its first step at once, and tells where it is seen", () => {
    const { root, pointer, times } = renderLargeSheet();
    const see = vi.fn<(role: string, point: Point) => void>();
    const late: Scenario = { cursors: { frontend: [draw("paper", 2, 3)] } };
    const scene = createScene(root, late, times, { arrivals: new Map([["frontend", { x: 100, y: -200 }]]), see });

    scene.setViewport(10_000);

    scene.tick(0);
    expect(pointer.style.transform).toBe("translate3d(100px, -200px, 0px)");
    expect(pointer.style.opacity).toBe("1");
    expect(see).toHaveBeenLastCalledWith("frontend", { x: 100, y: -200 });

    scene.tick(0.8);
    const [, landed] = see.mock.lastCall!;

    expect(landed.x).toBeCloseTo(0);
    expect(landed.y).toBeCloseTo(0);
    // It waits for its step out of sight.
    scene.tick(0.3);
    expect(pointer.style.opacity).toBe("0");
  });

  it("knows when every cursor has left the sheet", () => {
    const { root, times } = renderLargeSheet();
    const scene = createScene(root, scenario, times);

    scene.setViewport(10_000);
    scene.tick(1);
    expect(scene.isFinished()).toBe(false);

    scene.tick(0, true);
    expect(scene.isFinished()).toBe(true);
  });

  it("moves a label above while its rule holds", () => {
    expect(runScene(scenario, 0.5).pointer.hasAttribute("data-above")).toBe(true);
    expect(runScene({ ...scenario, labels: {} }, 0.5).pointer.hasAttribute("data-above")).toBe(false);
  });

  it("moves a label to the other side only right of the point its rule names", () => {
    const flipAt = (rightOf: number) =>
      runScene(
        { ...scenario, labels: { flip: [{ cursor: "frontend", after: 3, rightOf }] } },
        3.5,
      ).pointer.hasAttribute("data-flip");

    expect(flipAt(50)).toBe(true);
    expect(flipAt(150)).toBe(false);
  });

  it("points a check at the corner the step asks for", () => {
    expect(runScene(scenario, 3.5).pointer.style.transform).toBe("translate3d(100px, 0px, 0px)");
    expect(runScene({ ...scenario, steps: {} }, 3.5).pointer.style.transform).toBe("translate3d(100px, 20px, 0px)");
  });

  it("leaves a drawn step to its effects when it does not fade in", () => {
    expect(runScene(scenario, 2).step("paper").style.opacity).toBe("1");
    expect(runScene({ ...scenario, steps: { paper: { fadeIn: false } } }, 2).step("paper").style.opacity).toBe("");
  });

  it("places the size label of a frame as the step asks", () => {
    const { root, times } = renderLargeSheet();
    const size = root.querySelector<HTMLElement>("[data-size]")!;
    const scene = createScene(root, scenario, times);

    scene.setViewport(10_000);
    scene.tick(0.5);

    expect(size.style.display).toBe("none");
    scene.tick(2);
    expect(size.style.top).toBe("-21px");
  });

  it("fades a cursor out while it waits between distant steps", () => {
    const distant: Scenario = { cursors: { frontend: [draw("paper", 0, 1), draw("more", 2, 3)] } };
    const opacityAt = (seconds: number) => Number(runScene(distant, seconds).pointer.style.opacity);

    expect(opacityAt(1.4)).toBe(0);
    expect(opacityAt(2)).toBe(1);
  });

  it("flies a cursor in a lower arc on a narrow screen", () => {
    const hop: Scenario = { cursors: { frontend: [draw("paper", 0, 1), draw("more", 1.2, 2)] } };
    const heightAt = () => positionOf(runScene(hop, 1.1).pointer).y;
    const wide = heightAt();

    window.matchMedia = vi.fn().mockReturnValue({ matches: true });

    expect(heightAt()).toBeGreaterThan(wide);
  });

  it("ignores a step listed without options", () => {
    expect(() => runScene({ ...scenario, steps: { ...scenario.steps, title: undefined } }, 1)).not.toThrow();
  });

  it("skips the steps meant only for wide screens on a narrow one", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const wideTitle: Scenario = {
      cursors: { frontend: [draw("paper", 0, 1), draw("title", 1, 2, { wideOnly: true })] },
    };

    expect(runScene(wideTitle, 0).step("title").style.opacity).toBe("");
  });

  it("leaves a cursor whose steps are all skipped off a narrow screen", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    const wideOnly: Scenario = { cursors: { frontend: [draw("title", 0, 1, { wideOnly: true })] } };

    expect(runScene(wideOnly, 1).pointer.style.display).toBe("");
  });

  it("keeps the cursors out of an effect", () => {
    const { pointer } = runScene(
      {
        ...scenario,
        effects: [
          { by: "frontend", selector: "[data-dot], [data-pointer]", at: [0, 1], style: { "--dot": ["0px", "10px"] } },
        ],
      },
      1,
    );

    expect(pointer.style.getPropertyValue("--dot")).toBe("");
  });

  it("names the sheet itself when it is missing", () => {
    const { root, step, times } = renderLargeSheet();

    step("paper").removeAttribute("data-step");

    expect(() => createScene(root, scenario, times)).toThrow('[data-step="paper"]');
  });

  const broken: { problem: string; scenario: Scenario; message: string }[] = [
    {
      problem: "a step a control waits for is missing",
      scenario: { ...scenario, steps: { more: { enabledAfter: "gone" } } },
      message: "The scenario has no step gone to enable more after",
    },
    {
      problem: "a control waits for a step that narrow screens skip",
      scenario: {
        ...scenario,
        cursors: {
          frontend: [draw("paper", 0, 1), typeText("title", 1, 2, { wideOnly: true }), draw("more", 2, 3)],
        },
      },
      message: "more cannot wait for title, which narrow screens skip",
    },
    {
      problem: "a step that is not a control waits",
      scenario: { ...scenario, steps: { title: { enabledAfter: "paper" } } },
      message: "Only a control can wait for another step: title",
    },
    {
      problem: "a cursor has no tasks",
      scenario: { ...scenario, cursors: { frontend: [] } },
      message: "The frontend cursor has no tasks",
    },
    {
      problem: "an effect has no elements",
      scenario: { ...scenario, effects: [{ by: "frontend", selector: "em", at: [0, 1], style: { opacity: [0, 1] } }] },
      message: "The sheet has no element matching em for an effect",
    },
    {
      problem: "an effect lacks a value for a moment",
      scenario: { ...scenario, effects: [{ by: "frontend", step: "title", at: [0, 1], style: { opacity: [0] } }] },
      message: "The effect on opacity needs a value for each moment",
    },
    {
      problem: "an effect follows a cursor the scenario does not cast",
      scenario: { ...scenario, effects: [{ by: "qa", step: "title", at: [0, 1], style: { opacity: [0, 1] } }] },
      message: "The scenario has no qa cursor",
    },
    {
      problem: "a cursor keeps pace with a cursor the scenario does not cast",
      scenario: { cursors: { frontend: [draw("paper", 0, 1, { keepsPaceWith: "qa" })] } },
      message: "The scenario has no qa cursor",
    },
    {
      problem: "a cursor keeps pace with itself",
      scenario: { cursors: { frontend: [draw("paper", 0, 1, { keepsPaceWith: "frontend" })] } },
      message: "The frontend cursor cannot keep pace with itself",
    },
    {
      problem: "a cursor keeps pace with two cursors",
      scenario: {
        cursors: {
          frontend: [draw("paper", 0, 1)],
          qa: [draw("title", 0, 1)],
          design: [draw("note", 0, 1, { keepsPaceWith: "frontend" }), draw("more", 1, 2, { keepsPaceWith: "qa" })],
        },
      },
      message: "The design cursor keeps pace with more than one cursor",
    },
    {
      problem: "a cursor keeps pace with one that keeps pace too",
      scenario: {
        cursors: {
          frontend: [draw("paper", 0, 1, { keepsPaceWith: "design" })],
          design: [draw("note", 0, 1, { keepsPaceWith: "frontend" })],
        },
      },
      message: "The frontend cursor cannot keep pace with design, which keeps pace too",
    },
    {
      problem: "a cursor is missing from the sheet",
      scenario: { cursors: { qa: [draw("paper", 0, 1)] } },
      message: '[data-cursor="qa"]',
    },
  ];

  it.each(broken)("names the problem when $problem", ({ scenario: config, message }) => {
    const { root, times } = renderLargeSheet();

    expect(() => createScene(root, config, times)).toThrow(message);
  });
});

describe("hideSheet", () => {
  it("hides the paper and the steps next to it, and leaves the steps on the paper to it", () => {
    document.body.innerHTML = `<div id="root">
      <span>Rail</span>
      <article data-step="paper"><p data-step="title">Title</p></article>
      <nav data-step="navigation"></nav>
    </div>`;
    const root = document.getElementById("root")!;

    hideSheet(root);
    const opacity = (selector: string) => root.querySelector<HTMLElement>(selector)!.style.opacity;

    expect(["span", "article", "p", "nav"].map(opacity)).toEqual(["", "0", "", "0"]);
  });
});

describe("stretchLines", () => {
  it("stretches the lines of the step to the width of the step", () => {
    const { root, step } = renderSheet();

    Object.defineProperty(step("name"), "clientWidth", { value: 300 });
    stretchLines(root, twoCursors);

    expect(step("name").style.getPropertyValue("--stretch")).toBe("3");
  });

  it("leaves the lines alone when no step stretches", () => {
    const { root, step } = renderSheet();

    stretchLines(root, { cursors: twoCursors.cursors });

    expect(step("name").style.getPropertyValue("--stretch")).toBe("");
  });

  it("names the step when it is missing", () => {
    const { root, step } = renderSheet();

    step("name").removeAttribute("data-step");

    expect(() => stretchLines(root, twoCursors)).toThrow('[data-step="name"]');
  });
});
