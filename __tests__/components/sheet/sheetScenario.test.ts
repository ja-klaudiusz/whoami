import { describe, expect, it } from "vitest";

import { scenarioCursors, type Scenario } from "@/assembly/scenario";
import { freelanceScenario } from "@/components/freelance/freelanceScenario";
import { nowyStylScenario } from "@/components/nowy-styl/nowyStylScenario";
import { checkButton, railLinkCheck } from "@/components/sheet/sheetScenario";
import { trididScenario } from "@/components/tridid/trididScenario";
import { worldlineScenario } from "@/components/worldline/worldlineScenario";
import { chapters, getNextChapter, type Chapter } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

const chapterScenarios: Record<Chapter, Scenario> = {
  freelance: freelanceScenario,
  "nowy-styl": nowyStylScenario,
  worldline: worldlineScenario,
  tridid: trididScenario,
};

describe("sheetScenario", () => {
  it("checks a button for 0.45 s from the given moment", () => {
    const task = checkButton("demo-link", 10.3);

    expect(task).toMatchObject({ step: "demo-link", action: "check", start: 10.3 });
    expect(task.end).toBeCloseTo(10.75);
  });

  it("checks the link on the rail 0.7 s after the end of its text, to a hundredth of a second", () => {
    expect([railLinkCheck(6.3, 9), railLinkCheck(8.4, 6), railLinkCheck(8.8, 11)].map(({ start }) => start)).toEqual([
      7.95, 9.97, 10.5,
    ]);
  });

  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ])("checks the link on the rail of every sheet 0.7 s after its text in $locale ends", ({ messages }) => {
    for (const chapter of chapters) {
      const next = getNextChapter(chapter);
      const text = next ? messages.Chapters[next].name : messages.Sheet.top;
      const tasks = scenarioCursors(chapterScenarios[chapter]).flatMap(([, cursorTasks]) => cursorTasks);
      const typed = tasks.find(({ step, action }) => step === "rail-link" && action === "type");
      const checked = tasks.find(({ step, action }) => step === "rail-link" && action === "check");
      const typedEnd = (typed?.start ?? 0) + (typed?.pace ?? 0) * text.length;

      expect(checked?.start, chapter).toBeCloseTo(typedEnd + 0.7, 2);
    }
  });
});
