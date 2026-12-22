import { describe, expect, it } from "vitest";

import { worldlineScenario } from "@/components/worldline/worldlineScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

describe("worldlineScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail of the last sheet leads back to the top.
    expectTasksInOrder(worldlineScenario, { ...messages.Chapters.worldline, "rail-link": messages.Sheet.top });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(worldlineScenario);
  });

  it("casts every cursor", () => {
    expect(Object.keys(worldlineScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
