import { describe, expect, it } from "vitest";

import { trididScenario } from "@/components/tridid/trididScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

describe("trididScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail of the last sheet leads back to the top.
    expectTasksInOrder(trididScenario, {
      ...messages.Chapters.tridid,
      "rail-link": messages.Sheet.top,
      "project-label": messages.Sheet.visit,
      "demo-label": messages.Chapters.tridid.demo,
    });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(trididScenario);
  });

  it("prints the chair, turns it and draws its slider by one cursor, and makes the buttons by two others", () => {
    const steps = (role: "design" | "architecture" | "qa") => trididScenario.cursors[role]?.map(({ step }) => step);

    expect(steps("design")).toEqual(["title", "image", "model", "model", "rotation", "rail-link"]);
    expect(steps("qa")?.slice(-4)).toEqual(["project-link", "project-label", "project-link", "demo-link"]);
    expect(steps("architecture")?.slice(-2)).toEqual(["demo-link", "demo-label"]);
  });

  it("casts every cursor", () => {
    expect(Object.keys(trididScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
