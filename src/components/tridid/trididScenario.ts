import { defineScenario, draw, print, stepsOf, turn, typeText } from "@/assembly";
import {
  body,
  checkButton,
  folio,
  image,
  inks,
  navigation,
  note,
  paper,
  railLink,
  railLinkCheck,
  role,
  sheetLabels,
  sheetSteps,
  slashes,
  textPace,
  title,
  titleRegister,
  tools,
} from "@/components/sheet/sheetScenario";

/**
 * The chair is printed, turned to show it from every side, and given the slider that turns it. The button to the
 * project is drawn, its label typed, and then it is checked, by the same cursor. Another cursor makes the button to
 * the demo beside it meanwhile, and the first one checks that too.
 */
export const trididScenario = defineScenario({
  cursors: {
    frontend: [paper, body(1.98), ...railLink(8.8)],
    design: [
      title(1.11),
      image(2.18),
      print("model", 3.16, 4.6),
      turn("model", 5.05, 7.15),
      draw("rotation", 7.6, 8.25),
      railLinkCheck(8.8, 11),
    ],
    architecture: [
      folio(0.83),
      role(1.65),
      ...slashes(3.6, 5, "qa"),
      draw("demo-link", 8.75, 9.4),
      typeText("demo-label", 9.46, { pace: textPace }),
    ],
    ai: [note(4.95)],
    qa: [
      navigation,
      ...inks,
      ...tools(3.6, 5),
      draw("project-link", 7.96, 8.61),
      typeText("project-label", 8.67, { pace: textPace }),
      checkButton("project-link", 9.6),
      checkButton("demo-link", 10.3),
    ],
  },
  steps: sheetSteps,
  effects: [{ by: "design", ...titleRegister(1.11) }],
  labels: sheetLabels,
});

/** Marks an element of the Tridid sheet as a step the cursors work on. */
export const trididStep = stepsOf(trididScenario);
