import { describe, expect, it } from "vitest";

import { proximaPosScenario } from "@/components/proxima-pos/proximaPosScenario";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";
import { expectEffectsComplete, expectTasksInOrder } from "@tests/helpers/scenario";

describe("proximaPosScenario", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("keeps the steps of each cursor in order, one at a time, with the texts in $locale", ({ messages }) => {
    // The link on the rail of the last sheet leads back to the top.
    expectTasksInOrder(proximaPosScenario, {
      ...messages.Chapters["proxima-pos"],
      "rail-link": messages.Sheet.top,
      "project-label": messages.Chapters["proxima-pos"].site,
    });
  });

  it("gives each effect a value for every moment", () => {
    expectEffectsComplete(proximaPosScenario);
  });

  it("prints the ticket by one cursor, and makes the button by the cursor of the tools", () => {
    const steps = (role: "architecture" | "qa") => proximaPosScenario.cursors[role]?.map(({ step }) => step);

    expect(steps("architecture")).toEqual(["folio", "image", "printer", "receipt", "kitchen", "order", "barcode"]);
    expect(proximaPosScenario.cursors.architecture?.find(({ step }) => step === "receipt")?.action).toBe("feed");
    expect(steps("qa")?.slice(-3)).toEqual(["project-link", "project-label", "project-link"]);
  });

  it("casts every cursor", () => {
    expect(Object.keys(proximaPosScenario.cursors)).toEqual(["frontend", "design", "architecture", "ai", "qa"]);
  });
});
