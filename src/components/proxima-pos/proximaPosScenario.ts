import { defineScenario, draw, feed, print, stepsOf, wipe } from "@/assembly";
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
 * One cursor prints the ticket of an order: it draws the printer, feeds the ticket out of it, and prints its header,
 * its number and its barcode. The cursor of the tools then draws the button to the project, types its label and
 * checks it.
 */
export const proximaPosScenario = defineScenario({
  cursors: {
    frontend: [paper, body(2.24), ...railLink(7.4)],
    design: [title(1.36), ...slashes(3.6, 5, "qa"), railLinkCheck(7.4, 11)],
    architecture: [
      folio(0.85),
      image(1.91),
      draw("printer", 3.02, 3.64),
      feed("receipt", 3.98, 5.24),
      wipe("kitchen", 5.53, 6.15),
      print("order", 6.42, 7.06),
      wipe("barcode", 7.42, 8.17),
    ],
    ai: [role(1.46), note(5.52)],
    qa: [
      navigation,
      ...inks,
      ...tools(3.6, 5),
      ...button("project-link", "project-label", 7.96),
      checkButton("project-link", 9.6),
    ],
  },
  steps: sheetSteps,
  effects: [{ by: "design", ...titleRegister(1.36) }],
  labels: sheetLabels,
});

/** Marks an element of the Proxima POS sheet as a step the cursors work on. */
export const proximaPosStep = stepsOf(proximaPosScenario);
