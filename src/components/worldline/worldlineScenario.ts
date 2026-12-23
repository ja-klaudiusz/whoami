import { defineScenario, draw, paste, stepsOf, trace, wipe } from "@/assembly";
import {
  body,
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
 * One cursor makes the payment, from the card to the mark that approves it. The cursor of the note
 * draws the rail first, as nothing else waits for it then.
 */
export const worldlineScenario = defineScenario({
  cursors: {
    frontend: [paper, body(2.14), ...railLink(8.4)],
    design: [title(1.12), ...tools(3.6, 5), railLinkCheck(8.4, 6)],
    architecture: [folio(1.03), role(1.94), ...slashes(3.6, 5, "design")],
    ai: [navigation, ...inks, note(3.7)],
    qa: [
      image(2.16),
      draw("card", 3.16, 3.98),
      paste("chip", 4.33, 4.88),
      wipe("details", 5.24, 5.94),
      wipe("signal", 6.24, 6.88),
      draw("badge", 7.25, 7.85),
      trace("approved", 8.13, 8.78),
    ],
  },
  steps: sheetSteps,
  effects: [{ by: "design", ...titleRegister(1.12) }],
  labels: sheetLabels,
});

/** Marks an element of the Worldline sheet as a step the cursors work on. */
export const worldlineStep = stepsOf(worldlineScenario);
