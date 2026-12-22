import { describe, expect, it } from "vitest";

import { nowyStylScenario } from "@/components/nowy-styl/nowyStylScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

describe("nowyStylScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail leads on to the next chapter.
    expectTasksInOrder(nowyStylScenario, {
      ...messages.Chapters["nowy-styl"],
      "rail-link": messages.Chapters.worldline.name,
    });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(nowyStylScenario);
  });

  it("casts every cursor", () => {
    expect(Object.keys(nowyStylScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
