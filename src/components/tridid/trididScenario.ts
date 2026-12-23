import { defineScenario, draw, print, stepsOf, turn } from "@/assembly";
import {
  body,
  button,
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
  title,
  titleRegister,
  tools,
} from "@/components/sheet/sheetScenario";

/**
 * The chair is printed, turned to show it from every side, and given the slider that turns it. The
 * button to the project is drawn, its label typed, and then it is checked, by the same cursor.
 * Another cursor makes the button to the demo beside it meanwhile, and the first one checks that
 * too.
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
      railLinkCheck(8.8, 8),
    ],
    architecture: [folio(0.83), role(1.65), ...slashes(3.6, 5, "qa"), ...button("demo-link", "demo-label", 8.75)],
    ai: [note(4.95)],
    qa: [
      navigation,
      ...inks,
      ...tools(3.6, 5),
      ...button("project-link", "project-label", 7.96),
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
