import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCoverScene, fitCoverName } from "@/assembly/scene";

const rect = { x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20 } as DOMRect;

const rows = Array.from(
  { length: 5 },
  (_, row) => `<div><span data-step="label${row}">Label</span><span data-step="value${row}">Value</span></div>`,
).join("");

const cursors = Array.from(
  { length: 5 },
  () => `<div data-cursor><div data-frame><b data-size></b></div><div data-pointer></div></div>`,
).join("");

function renderSheet() {
  document.body.innerHTML = `<div id="root">
    <article data-step="paper">
      <div data-step="rule"><span data-step="role">Role</span></div>
      <h1 data-step="name"><span>First</span><span>Second</span></h1>
      <p data-step="bio">Bio</p>
      <button data-step="projects">Projects</button>
      <button data-step="experience">Experience</button>
      <svg data-step="proof"><g data-plate></g><g data-plate></g><g data-plate></g></svg>
      <section data-step="ticket">
        <div data-step="ticket-head">Profile</div>
        ${rows}
        <button data-step="next"><span data-step="label5">Next</span><span data-step="value5">Sheet</span><svg></svg></button>
      </section>
    </article>
    ${cursors}
  </div>`;
  const root = document.getElementById("root")!;
  const step = (name: string) => root.querySelector<HTMLElement>(`[data-step="${name}"]`)!;
  return { root, step, times: [0, 0, 0, 0, 0] };
}

beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(rect);
  Range.prototype.getBoundingClientRect = () => rect;
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createCoverScene", () => {
  it("names a step that is missing from the sheet", () => {
    const { root, step, times } = renderSheet();
    step("bio").removeAttribute("data-step");

    expect(() => createCoverScene(root, times)).toThrow('[data-step="bio"]');
  });

  it("hides every step until its cursor reaches it", () => {
    const { root, step, times } = renderSheet();
    const scene = createCoverScene(root, times);
    scene.setViewport(10_000);
    scene.tick(0);

    expect(step("paper").style.opacity).toBe("0");
    expect(step("bio").style.clipPath).toBe("inset(100%)");
    expect(step("label0").style.clipPath).toBe("inset(100%)");
    expect(step("projects").inert).toBe(true);
    expect(step("next").inert).toBe(true);
    expect(root.dataset.ready).toBe("true");
  });

  it("moves the cursors with time and reports that they still work", () => {
    const { root, step, times } = renderSheet();
    const scene = createCoverScene(root, times);
    scene.setViewport(10_000);

    expect(scene.tick(1.3)).toBe(true);
    expect(times).toEqual([1.3, 1.3, 1.3, 1.3, 1.3]);
    expect(step("paper").style.opacity).toBe("1");
    expect(root.querySelector<HTMLElement>("[data-pointer]")!.style.display).toBe("block");
  });

  it("frames the element a cursor works on and labels the frame", () => {
    const { root, times } = renderSheet();
    const scene = createCoverScene(root, times);
    scene.setViewport(10_000);
    scene.tick(5.8);
    const checkFrame = root.querySelectorAll<HTMLElement>("[data-frame]")[4];

    expect(checkFrame.style.display).toBe("block");
    expect(checkFrame.style.opacity).toBe("1");
    expect(checkFrame.querySelector<HTMLElement>("[data-size]")?.dataset.label).toBe("✓ OK");
  });

  it("marks a typing cursor with the line height and keeps its label inside a small sheet", () => {
    const { root, times } = renderSheet();
    const scene = createCoverScene(root, times);
    scene.setViewport(10_000);
    scene.tick(2.5);
    const typing = root.querySelector<HTMLElement>("[data-pointer]")!;

    expect(typing.hasAttribute("data-typing")).toBe(true);
    expect(typing.style.getPropertyValue("--height")).toMatch(/^\d+(\.\d+)?px$/);
    expect(typing.hasAttribute("data-flip")).toBe(true);
    expect(typing.hasAttribute("data-above")).toBe(true);
  });

  it("lets each cursor approach its first step only until shortly before it, while the step is out of view", () => {
    const { root, step, times } = renderSheet();
    const scene = createCoverScene(root, times);
    scene.setViewport(5);
    scene.tick(3);

    expect(times[0]).toBe(0);
    expect(times[1]).toBeCloseTo(0.71);
    expect(times[2]).toBeCloseTo(0.93);
    expect(step("bio").style.clipPath).toBe("inset(100%)");
    scene.tick(5);
    expect(scene.tick(1)).toBe(false);
  });

  it("shows the finished sheet and puts the cursors away", () => {
    const { root, step, times } = renderSheet();
    createCoverScene(root, times).tick(0, true);

    for (const name of ["bio", "role", "label0", "value5"]) expect(step(name).style.clipPath).toBe("none");
    for (const name of ["paper", "rule", "ticket", "proof"]) expect(step(name).style.opacity).toBe("1");
    expect(step("projects").inert).toBe(false);
    expect(step("next").inert).toBe(false);
    expect(step("name").style.getPropertyValue("--offset")).toBe("0.014em");
    for (const part of root.querySelectorAll<HTMLElement>("[data-pointer], [data-frame]")) {
      expect(part.style.display).not.toBe("block");
    }
  });
});

describe("fitCoverName", () => {
  it("stretches both lines of the name to the width of the column", () => {
    const { root, step } = renderSheet();
    Object.defineProperty(step("name"), "clientWidth", { value: 300 });
    fitCoverName(root);

    for (const line of step("name").querySelectorAll("span")) expect(line.style.transform).toBe("scaleX(3)");
  });
});
