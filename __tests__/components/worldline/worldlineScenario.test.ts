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
    expectTasksInOrder(worldlineScenario, {
      ...messages.Chapters.worldline,
      "rail-link": messages.Chapters.tridid.name,
    });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(worldlineScenario);
  });

  it("casts every cursor", () => {
    expect(Object.keys(worldlineScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
