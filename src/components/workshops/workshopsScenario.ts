import { check, defineScenario, stepsOf, stroke, type CursorRole } from "@/assembly";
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
 * The moment the drawing of the tag begins: the guides of the grid, stronger until then, fade as
 * the pens work.
 */
const begins = 3.13;
const openDrawn = [3.44, 4.53] as const;
const closeDrawn = [3.64, 4.73] as const;
const slashDrawn = [4.78, 5.42] as const;

/** A ring spreads from where a pen touches down, and fades. */
const touch = (by: CursorRole, piece: "open" | "close" | "slash", start: number) => ({
  by,
  selector: `[data-touch="${piece}"]`,
  at: [start - 0.01, start, start + 0.31],
  style: { scale: [0.18, 0.18, 1], "stroke-opacity": [0, 1, 0] },
  ease: [0.33, 1, 0.68, 1] as const,
});

/**
 * Three cursors draw the pieces of a tag, `</>`, each the piece of its own color: the brackets
 * nearly together, then the slash between them, and the grid flashes as the tag is complete.
 */
export const workshopsScenario = defineScenario({
  cursors: {
    frontend: [paper, body(2.18), ...railLink(7.2)],
    design: [
      title(1.28),
      image(2.32),
      stroke("close", ...closeDrawn),
      ...slashes(5.6, 3, "qa"),
      railLinkCheck(7.2, 24),
    ],
    architecture: [folio(0.79), role(1.51), stroke("slash", ...slashDrawn)],
    ai: [stroke("open", ...openDrawn), note(5.6)],
    qa: [navigation, ...inks, ...tools(5.6, 3), check("tools", 8.22, 8.67)],
  },
  steps: sheetSteps,
  effects: [
    { by: "design", ...titleRegister(1.28) },
    {
      by: "architecture",
      selector: "[data-guides]",
      at: [begins, begins + 1.5, slashDrawn[0] + 0.49, slashDrawn[0] + 0.68, slashDrawn[0] + 0.86],
      style: { "stroke-opacity": [0.34, 0.16, 0.16, 0.54, 0.16] },
    },
    touch("ai", "open", openDrawn[0]),
    touch("design", "close", closeDrawn[0]),
    touch("architecture", "slash", slashDrawn[0]),
  ],
  labels: sheetLabels,
});

/** Marks an element of the Workshops sheet as a step the cursors work on. */
export const workshopsStep = stepsOf(workshopsScenario);
