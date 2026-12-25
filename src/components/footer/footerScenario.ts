import { check, defineScenario, draw, paste, pull, stepsOf, typeText, wipe, type CursorRole } from "@/assembly";

/**
 * The inks of the mark beside the title, from the bottom one up, each pulled into place by its own
 * cursor along an unseen path that ends at its tip.
 */
export const markInks = ["yellow", "magenta", "cyan"] as const;

type MarkInk = (typeof markInks)[number];

/** The ink shows over the last stretch of its pull, as its cursor brings it to the tip. */
const showInk = (ink: MarkInk, by: CursorRole, at: readonly number[]) => ({
  by,
  selector: `[data-mark="${ink}"]`,
  at,
  style: { opacity: [0, 1] },
});

/**
 * How the cursors assemble the footer, in seconds from the moment it appears: the texts are typed,
 * the links drawn and checked, and the inks of the mark pulled into place last.
 */
export const footerScenario = defineScenario({
  cursors: {
    frontend: [typeText("title", 0.36, 1.15), typeText("description", 1.38, 3.62), pull("cyan", 4.65, 5.3)],
    design: [
      wipe("profiles", 0.47, 0.86),
      draw("linkedin", 1, 1.52),
      draw("github", 1.79, 2.31),
      pull("magenta", 4.84, 5.49),
    ],
    architecture: [draw("source", 1.35, 2.04), typeText("source-label", 2.19, 2.83), pull("yellow", 5.03, 5.68)],
    ai: [
      wipe("rule", 1.1, 1.82),
      typeText("credit", 2.04, 2.82),
      paste("swatches", 3, 3.36, { wideOnly: true }),
      draw("download", 3.57, 4),
      typeText("consent", 4.12, 4.62),
    ],
    qa: [
      check("linkedin", 2.46, 2.79),
      check("github", 3.04, 3.35),
      check("source", 3.78, 4.09),
      check("download", 4.5, 4.8),
      check("consent", 4.95, 5.25),
    ],
  },
  steps: {
    // The footer itself, which no cursor draws: it shows as the cursors start.
    paper: {},
    // The link shows through its label, typed after the link is drawn.
    source: { enabledAfter: "source-label" },
    // The link is at the bottom of the footer, so its size is shown above it.
    download: { sizeLabel: "above" },
    swatches: { sizeLabel: "none" },
  },
  effects: [
    showInk("cyan", "frontend", [5.12, 5.3]),
    showInk("magenta", "design", [5.31, 5.49]),
    showInk("yellow", "architecture", [5.5, 5.68]),
  ],
  labels: { belowTyping: true },
});

/** Marks an element of the footer as a step the cursors work on. */
export const footerStep = stepsOf(footerScenario);
