import { describe, expect, it } from "vitest";

import { swingAt } from "@/components/education/bookModel";
import { educationScenario } from "@/components/education/educationScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

/** The tasks of the scenario, each with its cursor. */
const tasks = Object.entries(educationScenario.cursors).flatMap(([role, cursorTasks]) =>
  cursorTasks.map((task) => ({ role, ...task })),
);
const taskOf = (step: string) => tasks.find((task) => task.step === step)!;

describe("educationScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail of the last sheet leads back to the top.
    const { role, details } = messages.Chapters.education;

    expectTasksInOrder(educationScenario, { role, "rail-link": messages.Sheet.top, "details-label": details.label });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(educationScenario);
  });

  it("pulls the halves of the book open together and folds them together, by two cursors", () => {
    for (const [left, right] of [
      ["open-left", "open-right"],
      ["fold-left", "fold-right"],
    ]) {
      expect([taskOf(left).start, taskOf(left).end]).toEqual([taskOf(right).start, taskOf(right).end]);
      expect(taskOf(left).role).not.toBe(taskOf(right).role);
    }
  });

  it("turns the page between, then hangs the cord and drops the tassel once the cap is folded", () => {
    const order = ["open-left", "page", "fold-left", "cord", "tassel"].map((step) => taskOf(step).start);

    expect(order.toSorted((one, other) => one - other)).toEqual(order);
    expect(taskOf("cord").start).toBeGreaterThanOrEqual(taskOf("fold-left").end ?? 0);
  });

  it("draws the square of the sign and the plus in it by two cursors, the square first", () => {
    expect(taskOf("plus-box").role).not.toBe(taskOf("plus-across").role);
    expect(taskOf("plus-across").start).toBeGreaterThanOrEqual(taskOf("plus-box").end ?? 0);
    expect(taskOf("plus-down").start).toBeGreaterThanOrEqual(taskOf("plus-across").end ?? 0);
  });

  it("swings the tassel from the moment it drops until it settles where it hangs", () => {
    const swing = educationScenario.effects?.find(({ selector }) => selector === "[data-swing]");

    expect(swing?.at[0]).toBe(taskOf("tassel").end);
    expect(swing?.style.rotate[0]).toBe(`${swingAt(0).toFixed(2)}deg`);
    // It settles where it hangs in print and without the cursors.
    expect(swing?.style.rotate.at(-1)).toBe("-5.00deg");
  });
});
