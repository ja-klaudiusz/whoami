import { describe, expect, it } from "vitest";

import { scenarioCursors, type Scenario } from "@/assembly/scenario";
import { educationScenario } from "@/components/education/educationScenario";
import { freelanceScenario } from "@/components/freelance/freelanceScenario";
import { healookScenario } from "@/components/healook/healookScenario";
import { nowyStylScenario } from "@/components/nowy-styl/nowyStylScenario";
import { proximaPosScenario } from "@/components/proxima-pos/proximaPosScenario";
import { rdcCoreScenario } from "@/components/rdc-core/rdcCoreScenario";
import { button, checkButton, railLinkCheck } from "@/components/sheet/sheetScenario";
import { trididScenario } from "@/components/tridid/trididScenario";
import { workshopsScenario } from "@/components/workshops/workshopsScenario";
import { worldlineScenario } from "@/components/worldline/worldlineScenario";
import { chapters, getNextChapter, type Chapter } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

const chapterScenarios: Record<Chapter, Scenario> = {
  freelance: freelanceScenario,
  "nowy-styl": nowyStylScenario,
  worldline: worldlineScenario,
  tridid: trididScenario,
  "rdc-core": rdcCoreScenario,
  "proxima-pos": proximaPosScenario,
  healook: healookScenario,
  workshops: workshopsScenario,
  education: educationScenario,
};

describe("sheetScenario", () => {
  it("draws a button for 0.65 s, and types its label once its frame is drawn", () => {
    const [drawn, typed] = button("demo-link", "demo-label", 7.3);

    expect(drawn).toMatchObject({ step: "demo-link", action: "draw", start: 7.3 });
    expect(drawn.end).toBeCloseTo(7.95);
    expect(typed).toMatchObject({ step: "demo-label", action: "type" });
    expect(typed.start).toBeCloseTo(8.01);
  });

  it("checks a button for 0.45 s from the given moment", () => {
    const task = checkButton("demo-link", 10.3);

    expect(task).toMatchObject({ step: "demo-link", action: "check", start: 10.3 });
    expect(task.end).toBeCloseTo(10.75);
  });

  it("checks the link on the rail for 0.9 s, long enough to be seen at the edge of the sheet", () => {
    const task = railLinkCheck(6.3, 9);

    expect((task.end ?? 0) - task.start).toBeCloseTo(0.9);
  });

  it("checks the link on the rail 0.7 s after the end of its text, to a hundredth of a second", () => {
    expect([railLinkCheck(6.3, 9), railLinkCheck(8.4, 6), railLinkCheck(8.8, 11)].map(({ start }) => start)).toEqual([
      7.95, 9.97, 10.5,
    ]);
  });

  it("checks the link on the rail of every sheet 0.7 s after its text ends, in the language where it is longer", () => {
    for (const chapter of chapters) {
      const next = getNextChapter(chapter);
      const length = Math.max(
        ...[en, pl].map((messages) => (next ? messages.Chapters[next].name : messages.Sheet.top).length),
      );
      const tasks = scenarioCursors(chapterScenarios[chapter]).flatMap(([, cursorTasks]) => cursorTasks);
      const typed = tasks.find(({ step, action }) => step === "rail-link" && action === "type");
      const checked = tasks.find(({ step, action }) => step === "rail-link" && action === "check");
      const typedEnd = (typed?.start ?? 0) + (typed?.pace ?? 0) * length;

      expect(checked?.start, chapter).toBeCloseTo(typedEnd + 0.7, 2);
    }
  });
});
