import { check, defineScenario, draw, print, scan, stepsOf, wipe } from "@/assembly";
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
 * One cursor frames the face, prints it, scans it with a beam, and measures it by its landmarks
 * and their mesh.
 */
export const healookScenario = defineScenario({
  cursors: {
    frontend: [paper, body(2.08), ...railLink(6.6)],
    design: [title(1.2), ...slashes(3.6, 3, "qa"), railLinkCheck(6.6, 9)],
    architecture: [folio(0.8), role(1.6), note(5.88)],
    ai: [
      image(1.85),
      draw("finder", 2.89, 3.59),
      print("face", 3.9, 4.86),
      scan("beam", 5.14, 6.64),
      print("landmarks", 6.95, 7.61),
      wipe("mesh", 7.89, 8.6),
    ],
    qa: [navigation, ...inks, ...tools(3.6, 3), check("tools", 6.22, 6.67)],
  },
  steps: sheetSteps,
  effects: [{ by: "design", ...titleRegister(1.2) }],
  labels: sheetLabels,
});

/** Marks an element of the Healook sheet as a step the cursors work on. */
export const healookStep = stepsOf(healookScenario);
