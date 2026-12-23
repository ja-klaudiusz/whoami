import { check, defineScenario, draw, pull, stepsOf, stroke, typeText } from "@/assembly";
import { swingAt } from "@/components/education/bookModel";
import {
  button,
  folio,
  image,
  inks,
  navigation,
  paper,
  railLink,
  railLinkCheck,
  role,
  sheetLabels,
  sheetSteps,
  title,
  titleRegister,
} from "@/components/sheet/sheetScenario";

/**
 * The page and the cap follow the halves of the book: their cursor keeps pace with the one of the
 * left half.
 */
const together = { keepsPaceWith: "frontend" } as const;
const opens = 3.12;
const folds = [5.34, 6.18] as const;
/**
 * The tassel drops, and swings until it settles where it hangs, as the sine of its swing comes
 * back to zero.
 */
const dropped = 7.23;
const settles = (4 * Math.PI) / 11;
const swing = [...Array.from({ length: 23 }, (_, index) => index * 0.05), settles];

/**
 * Two cursors pull the halves of a book open, another turns its page, then the first two fold the
 * book into a cap, and the third hangs the tassel on its cord. The bar of the panel with the
 * degrees and the training is drawn and its name typed like a button; one cursor draws the square
 * of its sign, and another the plus in it.
 */
export const educationScenario = defineScenario({
  cursors: {
    frontend: [
      paper,
      image(2.22),
      pull("open-left", opens, 3.8),
      pull("fold-left", ...folds),
      draw("plus-box", 6.5, 6.95),
      ...railLink(8.65),
    ],
    design: [
      title(1.28),
      pull("open-right", opens, 3.8),
      pull("fold-right", ...folds),
      stroke("plus-across", 7.05, 7.35),
      stroke("plus-down", 7.4, 7.7),
      railLinkCheck(8.65, 11),
    ],
    architecture: [
      folio(0.79),
      role(1.43),
      pull("page", 4, 4.87, together),
      pull("cord", 6.34, 6.83, together),
      pull("tassel", 6.84, dropped, together),
      check("image", 8.16, 8.52),
    ],
    ai: [typeText("body", 2.08, 5.3), typeText("note", 5.58, 8.19)],
    qa: [navigation, ...inks, ...button("tools", "details-label", 5.62), check("tools", 8.45, 8.88)],
  },
  steps: sheetSteps,
  effects: [
    { by: "design", ...titleRegister(1.28) },
    {
      by: "architecture",
      selector: "[data-swing]",
      at: swing.map((seconds) => dropped + seconds),
      style: { rotate: swing.map((seconds) => `${swingAt(seconds).toFixed(2)}deg`) },
    },
  ],
  labels: sheetLabels,
});

/** Marks an element of the Education sheet as a step the cursors work on. */
export const educationStep = stepsOf(educationScenario);
