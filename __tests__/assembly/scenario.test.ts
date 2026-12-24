import { describe, expect, it } from "vitest";

import {
  check,
  copy,
  defineScenario,
  draw,
  feed,
  measure,
  overprint,
  paste,
  print,
  pull,
  recolor,
  scan,
  scenarioCursors,
  slide,
  stepsOf,
  stroke,
  tap,
  trace,
  transform,
  turn,
  typeText,
  wipe,
} from "@/assembly/scenario";

describe("scenario helpers", () => {
  it("describe each task by its step, action and time", () => {
    expect(draw("paper", 0, 1)).toEqual({ step: "paper", action: "draw", start: 0, end: 1 });
    expect(typeText("bio", 1, 2)).toEqual({ step: "bio", action: "type", start: 1, end: 2 });
    expect(check("paper", 2, 3, { wideOnly: true })).toEqual({
      step: "paper",
      action: "check",
      start: 2,
      end: 3,
      wideOnly: true,
    });
  });

  it("name an action for each thing a cursor can do", () => {
    expect(
      [
        paste,
        slide,
        copy,
        recolor,
        measure,
        wipe,
        tap,
        trace,
        print,
        turn,
        feed,
        scan,
        stroke,
        pull,
        transform,
        overprint,
      ].map((helper) => helper("paper", 0, 1).action),
    ).toEqual([
      "paste",
      "slide",
      "copy",
      "recolor",
      "measure",
      "wipe",
      "tap",
      "trace",
      "print",
      "turn",
      "feed",
      "scan",
      "stroke",
      "pull",
      "transform",
      "overprint",
    ]);
  });

  it("describe a text typed at a pace instead of until a moment", () => {
    expect(typeText("bio", 1, { pace: 0.02 }, { wideOnly: true })).toEqual({
      step: "bio",
      action: "type",
      start: 1,
      pace: 0.02,
      wideOnly: true,
    });
  });
});

describe("scenarioCursors", () => {
  it("lists the cursors a scenario casts in the order of their roles", () => {
    const qa = [check("paper", 1, 2)];
    const frontend = [draw("paper", 0, 1)];

    expect(scenarioCursors({ cursors: { qa, frontend } })).toEqual([
      ["frontend", frontend],
      ["qa", qa],
    ]);
  });
});

describe("stepsOf", () => {
  const scenario = defineScenario({
    cursors: { frontend: [draw("paper", 0, 1), typeText("title", 1, 2), draw("more", 2, 3)] },
    steps: { more: { enabledAfter: "title" } },
    effects: [{ by: "frontend", step: "rule", at: [0, 1], style: { opacity: [0, 1] } }],
    stretchLines: "title",
  });
  const step = stepsOf(scenario);

  it.each(["paper", "title", "more", "rule"] as const)("marks an element as the %s step", (name) => {
    expect(step(name)).toEqual({ "data-step": name });
  });

  it("knows the steps of a scenario with nothing but tasks", () => {
    const only = stepsOf(defineScenario({ cursors: { frontend: [draw("paper", 0, 1)] } }));

    expect(only("paper")).toEqual({ "data-step": "paper" });
  });

  it("knows a step that has only options, with no task or effect", () => {
    const options = { rail: { fadeIn: false } } as const;
    const mark = stepsOf(defineScenario({ cursors: { frontend: [draw("paper", 0, 1)] }, steps: options }));

    expect(mark("rail")).toEqual({ "data-step": "rail" });
  });

  it("skips step options and effects that name no step", () => {
    const mark = stepsOf(
      defineScenario({
        cursors: { frontend: [draw("paper", 0, 1)] },
        steps: { paper: { sizeLabel: "none" } },
        effects: [{ by: "frontend", selector: "i", at: [0, 1], style: { opacity: [0, 1] } }],
      }),
    );

    expect(mark("paper")).toEqual({ "data-step": "paper" });
  });

  it("refuses a step the scenario does not know", () => {
    // @ts-expect-error The scenario has no such step.
    expect(() => step("bio")).toThrow("bio");
  });

  // eslint-disable-next-line vitest/expect-expect -- the type check runs the @ts-expect-error lines
  it("lets options name only the steps the cursors and effects work on", () => {
    defineScenario({
      cursors: { frontend: [draw("paper", 0, 1), draw("more", 1, 2)] },
      // @ts-expect-error No cursor works on the title.
      steps: { more: { enabledAfter: "title" } },
      // @ts-expect-error No cursor works on the title.
      stretchLines: "title",
    });
  });
});
