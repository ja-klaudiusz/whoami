import { describe, expect, it } from "vitest";

import { footerScenario, markInks } from "@/components/footer/footerScenario";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

const tasks = Object.values(footerScenario.cursors).flat();

describe("footerScenario", () => {
  it("keeps the steps of each cursor in order, one at a time", () => {
    expectTasksInOrder(footerScenario);
  });

  it("casts every cursor", () => {
    expect(Object.keys(footerScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });

  it("checks every link and the cookie settings once they are there", () => {
    const checked = tasks.filter((task) => task.action === "check");

    expect(checked.map((task) => task.step)).toEqual(["linkedin", "github", "source", "download", "consent"]);
  });

  it("pastes the swatches only on wide screens", () => {
    expect(tasks.find((task) => task.step === "swatches")?.wideOnly).toBe(true);
  });

  it("pulls each ink of the mark last, and shows it as its pull ends", () => {
    for (const ink of markInks) {
      const entry = Object.entries(footerScenario.cursors).find(([, list]) => list.some((task) => task.step === ink));
      const shown = footerScenario.effects?.find(({ selector }) => selector === `[data-mark="${ink}"]`);
      const pull = entry?.[1].at(-1);

      if (!entry || !shown || !pull) throw new Error(`The ${ink} ink has no cursor, pull, or effect.`);

      expect(pull).toMatchObject({ action: "pull", step: ink });
      expect(shown).toMatchObject({ by: entry[0], style: { opacity: [0, 1] } });
      expect(shown.at[0]).toBeGreaterThan(pull.start);
      expect(shown.at.at(-1)).toBe(pull.end);
    }
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(footerScenario);
  });
});
