import { describe, expect, it } from "vitest";

import { workshopsScenario } from "@/components/workshops/workshopsScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

/** The strokes of the scenario, each with the cursor that draws it, in the order they start. */
const strokes = Object.entries(workshopsScenario.cursors)
  .flatMap(([role, tasks]) =>
    tasks.filter(({ action }) => action === "stroke").map(({ step, start }) => ({ role, step, start })),
  )
  .sort((one, other) => one.start - other.start);

describe("workshopsScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail of the last sheet leads back to the top.
    expectTasksInOrder(workshopsScenario, { ...messages.Chapters.workshops, "rail-link": messages.Sheet.top });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(workshopsScenario);
  });

  it("draws each piece of the tag by the cursor of its color: the brackets nearly together, then the slash", () => {
    expect(strokes.map(({ role, step }) => [role, step])).toEqual([
      ["ai", "open"],
      ["design", "close"],
      ["architecture", "slash"],
    ]);
  });

  it("spreads a ring where each pen touches down, as it starts", () => {
    const touches = workshopsScenario.effects?.filter(({ selector }) => selector?.startsWith("[data-touch")) ?? [];
    expect(touches.map(({ by, selector, at }) => [by, selector, at[1]])).toEqual(
      strokes.map(({ role, step, start }) => [role, `[data-touch="${step}"]`, start]),
    );
  });

  it("casts every cursor", () => {
    expect(Object.keys(workshopsScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
