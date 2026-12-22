import { describe, expect, it } from "vitest";

import { freelanceScenario } from "@/components/freelance/freelanceScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

describe("freelanceScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail leads on to the next chapter.
    expectTasksInOrder(freelanceScenario, {
      ...messages.Chapters.freelance,
      "rail-link": messages.Chapters["nowy-styl"].name,
    });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(freelanceScenario);
  });

  it("casts every cursor", () => {
    expect(Object.keys(freelanceScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
