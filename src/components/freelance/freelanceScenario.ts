import { check, defineScenario, draw, paste, stepsOf, tap, wipe } from "@/assembly";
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

/** A browser window becomes a small working store. */
export const freelanceScenario = defineScenario({
  cursors: {
    frontend: [paper, body(2.3), ...railLink(6.3)],
    design: [
      title(1.38),
      image(2.42),
      draw("browser", 3.42, 4.14),
      paste("year", 4.48, 5.1),
      wipe("listing", 5.45, 6.12),
      draw("buy", 6.43, 7.03),
      tap("shop-pointer", 7.42, 7.94),
      railLinkCheck(6.3, 9),
    ],
    architecture: [folio(0.84), role(1.58), ...slashes(3.6, 3, "qa")],
    ai: [note(6.07)],
    qa: [navigation, ...inks, ...tools(3.6, 3), check("tools", 6.22, 6.67)],
  },
  steps: sheetSteps,
  effects: [{ by: "design", ...titleRegister(1.38) }],
  labels: sheetLabels,
});

/** Marks an element of the freelance sheet as a step the cursors work on. */
export const freelanceStep = stepsOf(freelanceScenario);
