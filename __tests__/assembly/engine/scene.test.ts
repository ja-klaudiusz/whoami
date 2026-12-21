import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createScene, stretchLines } from "@/assembly/engine/scene";
import { check, cursorRoles, draw, typeText, type Scenario } from "@/assembly/scenario";
import { coverScenario } from "@/components/cover/coverScenario";

const rect = { x: 0, y: 0, left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20 } as DOMRect;

const rows = ["specialisation", "frontend", "backend", "quality", "industries"]
  .map((fact) => `<div><span data-step="${fact}-label">Label</span><span data-step="${fact}-value">Value</span></div>`)
  .join("");

const cursorMarkup = (roles: readonly string[]) =>
  roles
    .map((role) => `<div data-cursor="${role}"><div data-frame><b data-size></b></div><div data-pointer></div></div>`)
    .join("");

function renderSheet() {
  document.body.innerHTML = `<div id="root">
    <article data-step="paper">
      <div data-step="rule"><span data-step="role">Role</span></div>
      <h1 data-step="name"><span>First</span><span>Second</span></h1>
      <p data-step="bio">Bio</p>
      <button data-step="projects">Projects</button>
      <button data-step="experience">Experience</button>
      <svg data-step="proof"><g data-plate="cyan"></g><g data-plate="magenta"></g><g data-plate="yellow"></g></svg>
      <section data-step="ticket">
        <div data-step="ticket-head">Profile</div>
        ${rows}
        <button data-step="next"><span data-step="next-label">Next</span><span data-step="next-value">Sheet</span><svg></svg></button>
      </section>
    </article>
    ${cursorMarkup(cursorRoles)}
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

describe("createScene with the cover scenario", () => {
  it("names a step that is missing from the sheet", () => {
    const { root, step, times } = renderSheet();
    step("bio").removeAttribute("data-step");

    expect(() => createScene(root, coverScenario, times)).toThrow('[data-step="bio"]');
  });

  it("hides every step until its cursor reaches it", () => {
    const { root, step, times } = renderSheet();
    const scene = createScene(root, coverScenario, times);
    scene.setViewport(10_000);
    scene.tick(0);

    expect(step("paper").style.opacity).toBe("0");
    expect(step("bio").style.clipPath).toBe("inset(100%)");
    expect(step("specialisation-label").style.clipPath).toBe("inset(100%)");
    expect(step("projects").inert).toBe(true);
    expect(step("next").inert).toBe(true);
    expect(root.dataset.ready).toBe("true");
  });

  it("moves the cursors with time and reports that they still work", () => {
    const { root, step, times } = renderSheet();
    const scene = createScene(root, coverScenario, times);
    scene.setViewport(10_000);

    expect(scene.tick(1.3)).toBe(true);
    expect(times).toEqual([1.3, 1.3, 1.3, 1.3, 1.3]);
    expect(step("paper").style.opacity).toBe("1");
    expect(root.querySelector<HTMLElement>("[data-pointer]")!.style.display).toBe("block");
  });

  it("frames the element a cursor works on and labels the frame", () => {
    const { root, times } = renderSheet();
    const scene = createScene(root, coverScenario, times);
    scene.setViewport(10_000);
    scene.tick(5.8);
    const checkFrame = root.querySelector<HTMLElement>('[data-cursor="qa"] [data-frame]')!;

    expect(checkFrame.style.display).toBe("block");
    expect(checkFrame.style.opacity).toBe("1");
    expect(checkFrame.querySelector<HTMLElement>("[data-size]")?.dataset.label).toBe("✓ OK");
  });

  it("marks a typing cursor with the line height and keeps its label inside a small sheet", () => {
    const { root, times } = renderSheet();
    const scene = createScene(root, coverScenario, times);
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
    const scene = createScene(root, coverScenario, times);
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
    createScene(root, coverScenario, times).tick(0, true);

    for (const name of ["bio", "role", "specialisation-label", "next-value"])
      expect(step(name).style.clipPath).toBe("none");
    for (const name of ["paper", "rule", "ticket", "proof"]) expect(step(name).style.opacity).toBe("1");
    expect(step("projects").inert).toBe(false);
    expect(step("next").inert).toBe(false);
    expect(step("name").style.getPropertyValue("--offset")).toBe("0.014em");
    for (const part of root.querySelectorAll<HTMLElement>("[data-pointer], [data-frame]")) {
      expect(part.style.display).not.toBe("block");
    }
  });
});

describe("createScene with any scenario", () => {
  // A large sheet, so the cursors stay clear of its edges and only the rules of the scenario move their labels.
  function renderSmallSheet() {
    document.body.innerHTML = `<div id="root">
      <article data-step="paper">
        <p data-step="title">Title</p>
        <i data-dot></i><i data-dot></i>
        <a data-step="more" href="#">More</a>
      </article>
      ${cursorMarkup(["frontend"])}
    </div>`;
    const root = document.getElementById("root")!;
    root.getBoundingClientRect = () => ({ ...rect, right: 1000, bottom: 1000, width: 1000, height: 1000 });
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
    const parts = renderSmallSheet();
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
    const { root, step, times } = renderSmallSheet();
    const scene = createScene(root, scenario, times);
    scene.setViewport(10_000);
    scene.tick(1.5);

    expect(step("more").inert).toBe(true);
    scene.tick(0.6);
    expect(step("more").inert).toBe(false);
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
    const { root, times } = renderSmallSheet();
    const size = root.querySelector<HTMLElement>("[data-size]")!;
    const scene = createScene(root, scenario, times);
    scene.setViewport(10_000);
    scene.tick(0.5);

    expect(size.style.display).toBe("none");
    scene.tick(2);
    expect(size.style.top).toBe("-21px");
  });

  it("skips the steps meant only for wide screens on a narrow one", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
    const wideTitle: Scenario = {
      cursors: { frontend: [draw("paper", 0, 1), draw("title", 1, 2, { wideOnly: true })] },
    };

    expect(runScene(wideTitle, 0).step("title").style.opacity).toBe("");
  });

  it("leaves a cursor whose steps are all skipped off a narrow screen", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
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
    const { root, step, times } = renderSmallSheet();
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
      problem: "a cursor is missing from the sheet",
      scenario: { cursors: { qa: [draw("paper", 0, 1)] } },
      message: '[data-cursor="qa"]',
    },
  ];

  it.each(broken)("names the problem when $problem", ({ scenario: config, message }) => {
    const { root, times } = renderSmallSheet();

    expect(() => createScene(root, config, times)).toThrow(message);
  });
});

describe("stretchLines", () => {
  it("stretches every line of the step to the width of the step", () => {
    const { root, step } = renderSheet();
    Object.defineProperty(step("name"), "clientWidth", { value: 300 });
    stretchLines(root, coverScenario);

    for (const line of step("name").querySelectorAll("span")) expect(line.style.transform).toBe("scaleX(3)");
  });

  it("names the step when it is missing", () => {
    const { root, step } = renderSheet();
    step("name").removeAttribute("data-step");

    expect(() => stretchLines(root, coverScenario)).toThrow('[data-step="name"]');
  });
});
