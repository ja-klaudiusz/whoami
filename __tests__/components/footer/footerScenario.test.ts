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

  it("checks every link once it is there", () => {
    const checked = tasks.filter((task) => task.action === "check");

    expect(checked.map((task) => task.step)).toEqual(["linkedin", "github", "source", "download"]);
  });

  it("pastes the swatches only on wide screens", () => {
    expect(tasks.find((task) => task.step === "swatches")?.wideOnly).toBe(true);
  });

  it("pulls each ink of the mark last, and shows it as its pull ends", () => {
    for (const ink of markInks) {
      const [role, cursorTasks] = Object.entries(footerScenario.cursors).find(([, list]) =>
        list.some((task) => task.step === ink),
      )!;
      const pull = cursorTasks.at(-1);
      const shown = footerScenario.effects?.find(({ selector }) => selector === `[data-mark="${ink}"]`);

      expect(pull).toMatchObject({ action: "pull", step: ink });
      expect(shown).toMatchObject({ by: role, style: { opacity: [0, 1] } });
      expect(shown?.at[0]).toBeGreaterThan(pull!.start);
      expect(shown?.at.at(-1)).toBe(pull?.end);
    }
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(footerScenario);
  });
});
