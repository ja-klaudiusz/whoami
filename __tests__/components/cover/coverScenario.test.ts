import { describe, expect, it } from "vitest";

import { coverScenario, nameTransformFrom } from "@/components/cover/coverScenario";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

const cursors = Object.entries(coverScenario.cursors);

describe("coverScenario", () => {
  it("keeps the steps of each cursor in order, one at a time", () => {
    expectTasksInOrder(coverScenario);
  });

  it("casts every cursor", () => {
    expect(cursors.map(([role]) => role)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });

  it("draws the proof target only on wide screens", () => {
    const proof = cursors.flatMap(([, tasks = []]) => tasks).find((task) => task.step === "proof");

    expect(proof?.wideOnly).toBe(true);
  });

  it("types every row of the profile", () => {
    const typed = cursors.flatMap(([, tasks = []]) =>
      tasks.filter((task) => task.action === "type").map((task) => task.step),
    );

    for (const row of ["specialisation", "frontend", "backend", "quality", "industries", "next"]) {
      expect(typed).toContain(`${row}-label`);
      expect(typed).toContain(`${row}-value`);
    }
  });

  it("transforms the name, which shows from the start, and fades in only the paper under it", () => {
    const name = cursors.flatMap(([, tasks = []]) => tasks).filter((task) => task.step === "name");

    expect(name.map((task) => task.action)).toEqual(["transform", "copy"]);
    expect(coverScenario.steps?.name?.transformFrom).toBe(nameTransformFrom);
    expect(coverScenario.steps?.paper?.fadeIn).toBe(false);
    expect(coverScenario.effects).toContainEqual(
      expect.objectContaining({ step: "paper", style: { "--paper-opacity": ["0%", "100%"] } }),
    );
  });

  it("overprints the inks of the name from its copy in their order, and then takes its key plate away", () => {
    const design = coverScenario.cursors.design ?? [];
    const overprinted = design.filter((task) => task.action === "overprint");
    const lastInk = overprinted.at(-1);

    expect(overprinted.map((task) => task.step)).toEqual(["name-cyan", "name-magenta", "name-yellow"]);
    expect(coverScenario.effects).toContainEqual(
      expect.objectContaining({ by: "design", step: "name", at: [lastInk?.end, expect.any(Number)] }),
    );
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(coverScenario);
  });
});
