import { describe, expect, it } from "vitest";

import { rdcCoreScenario } from "@/components/rdc-core/rdcCoreScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

describe("rdcCoreScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail of the last sheet leads back to the top.
    expectTasksInOrder(rdcCoreScenario, {
      ...messages.Chapters["rdc-core"],
      "rail-link": messages.Sheet.top,
      "project-label": messages.Sheet.source,
      "demo-label": messages.Chapters["rdc-core"].demo,
    });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(rdcCoreScenario);
  });

  it("builds the rule by one cursor, and makes the buttons by two others", () => {
    const steps = (role: "design" | "architecture" | "qa") => rdcCoreScenario.cursors[role]?.map(({ step }) => step);

    expect(steps("architecture")).toEqual([
      "folio",
      "image",
      "input",
      "branches",
      "rule",
      "choice-1",
      "choice-2",
      "choice-3",
      "valid",
    ]);
    expect(steps("qa")?.slice(-4)).toEqual(["project-link", "project-label", "project-link", "demo-link"]);
    expect(steps("design")?.slice(-3)).toEqual(["demo-link", "demo-label", "rail-link"]);
  });

  it("casts every cursor", () => {
    expect(Object.keys(rdcCoreScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
