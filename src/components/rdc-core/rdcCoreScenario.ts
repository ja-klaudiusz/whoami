import { defineScenario, draw, paste, stepsOf, trace, wipe } from "@/assembly";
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
 * One cursor builds the rule: the input, the branches it may take, the rule between them, the
 * three choices it leaves, and the check of the input. Another cursor draws the button to the
 * source code, types its label, and then checks it. A third one makes the button to the demo
 * beside it meanwhile, and the second one checks that too.
 */
export const rdcCoreScenario = defineScenario({
  cursors: {
    frontend: [paper, body(2.28), ...railLink(7.4)],
    design: [title(1.31), ...slashes(3.6, 3, "qa"), ...button("demo-link", "demo-label", 7.3), railLinkCheck(7.4, 11)],
    architecture: [
      folio(0.92),
      image(1.84),
      draw("input", 2.95, 3.55),
      wipe("branches", 3.91, 4.78),
      paste("rule", 5.04, 5.57),
      draw("choice-1", 5.92, 6.36),
      draw("choice-2", 6.62, 7.06),
      draw("choice-3", 7.32, 7.76),
      trace("valid", 8.24, 8.79),
    ],
    ai: [role(1.6), note(4.8)],
    qa: [
      navigation,
      ...inks,
      ...tools(3.6, 3),
      ...button("project-link", "project-label", 6.5),
      checkButton("project-link", 8.6),
      checkButton("demo-link", 9.3),
    ],
  },
  steps: sheetSteps,
  effects: [{ by: "design", ...titleRegister(1.31) }],
  labels: sheetLabels,
});

/** Marks an element of the RDC-Core sheet as a step the cursors work on. */
export const rdcCoreStep = stepsOf(rdcCoreScenario);
