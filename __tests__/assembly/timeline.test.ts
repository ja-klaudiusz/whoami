import { describe, expect, it } from "vitest";

import { coverTimeline } from "@/assembly/timeline";

describe("coverTimeline", () => {
  it.each([true, false])("keeps the steps of each cursor in order, one at a time (wide: %s)", (wide) => {
    for (const track of coverTimeline(wide)) {
      track.forEach((task, index) => {
        expect(task.end).toBeGreaterThan(task.start);
        if (index > 0) expect(task.start).toBeGreaterThanOrEqual(track[index - 1].end);
      });
    }
  });

  it("has one track per cursor", () => {
    expect(coverTimeline(true)).toHaveLength(5);
  });

  it("draws the proof target only on wide screens", () => {
    const steps = (wide: boolean) =>
      coverTimeline(wide)
        .flat()
        .map((task) => task.step);

    expect(steps(true)).toContain("proof");
    expect(steps(false)).not.toContain("proof");
  });

  it("types every row of the profile", () => {
    const typed = coverTimeline(true)
      .flat()
      .filter((task) => task.action === "type")
      .map((task) => task.step);

    for (let row = 0; row < 6; row++) {
      expect(typed).toContain(`label${row}`);
      expect(typed).toContain(`value${row}`);
    }
  });
});
