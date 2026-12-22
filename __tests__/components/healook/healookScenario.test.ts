import { describe, expect, it } from "vitest";

import { healookScenario } from "@/components/healook/healookScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

describe("healookScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail of the last sheet leads back to the top.
    expectTasksInOrder(healookScenario, { ...messages.Chapters.healook, "rail-link": messages.Sheet.top });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(healookScenario);
  });

  it("measures the face by one cursor, and scans it with the beam", () => {
    const tasks = healookScenario.cursors.ai ?? [];

    expect(tasks.map(({ step }) => step)).toEqual(["image", "finder", "face", "beam", "landmarks", "mesh"]);
    expect(tasks.find(({ step }) => step === "beam")?.action).toBe("scan");
  });

  it("casts every cursor", () => {
    expect(Object.keys(healookScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
