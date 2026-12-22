import { describe, expect, it } from "vitest";

import { coverScenario } from "@/components/cover/coverScenario";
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

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(coverScenario);
  });
});
