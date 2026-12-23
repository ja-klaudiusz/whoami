import { copy, defineScenario, draw, measure, recolor, slide, stepsOf } from "@/assembly";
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
 * Once the first variant has its color and size, it is copied and pasted quickly as the next four.
 */
const quickPastes = [2, 3, 4, 5].map((variant) =>
  slide(`variant-${variant}` as const, 6.92 + (variant - 2) * 0.3, 6.92 + (variant - 1) * 0.3 - 0.04),
);

/**
 * One chair is drawn, its copy gets a new color and becomes a row of variants, and the last one
 * gets the finish.
 */
export const nowyStylScenario = defineScenario({
  cursors: {
    frontend: [paper, body(2.53), ...railLink(7.85)],
    design: [
      title(1.64),
      image(2.68),
      draw("original", 3.71, 4.4),
      copy("original", 4.48, 4.82),
      slide("variant-1", 4.88, 5.46),
      recolor("variant-1", 5.52, 6.06),
      measure("variant-1", 6.12, 6.5),
      copy("variant-1", 6.56, 6.86),
      ...quickPastes,
      slide("finish", 8.16, 8.42),
      recolor("finish", 8.48, 9.02),
      railLinkCheck(7.85, 9),
    ],
    architecture: [folio(0.77), role(1.52), ...slashes(3.6, 5, "qa")],
    ai: [note(4.84)],
    qa: [navigation, ...inks, ...tools(3.6, 5)],
  },
  steps: sheetSteps,
  effects: [{ by: "design", ...titleRegister(1.64) }],
  labels: sheetLabels,
});

/** Marks an element of the Nowy Styl sheet as a step the cursors work on. */
export const nowyStylStep = stepsOf(nowyStylScenario);
