import { check, copy, defineScenario, draw, overprint, settle, stepsOf, transform, typeText } from "@/assembly";

/** The scale and turn the name starts from, as it shows before the scripts. */
export const nameTransformFrom = [0.62, -7] as const;

/** How the cursors assemble the cover, in seconds from the moment it appears. */
export const coverScenario = defineScenario({
  cursors: {
    frontend: [
      draw("paper", 0.24, 1.08),
      typeText("bio", 1.85, 5.25),
      typeText("frontend-value", 6.15, 6.51),
      typeText("quality-value", 7.72, 8.35),
    ],
    // The name shows from the start in its key plate, small and tilted; the design cursor
    // transforms it into place, copies it, and overprints its inks from the copy, one by one.
    design: [
      transform("name", 1, 2.75),
      copy("name", 2.85, 3.15),
      overprint("name-cyan", 3.25, 3.9),
      overprint("name-magenta", 4, 4.65),
      overprint("name-yellow", 4.75, 5.4),
      draw("next", 8.5, 9.12),
    ],
    architecture: [
      typeText("role", 1.33, 2.52),
      draw("projects", 2.99, 3.66),
      draw("ticket", 4.02, 4.58),
      typeText("specialisation-label", 5.49, 5.89),
      typeText("frontend-label", 6.18, 6.73),
      typeText("backend-label", 7, 7.27),
      typeText("quality-label", 7.61, 7.96),
      typeText("industries-label", 8.05, 8.42),
      typeText("next-label", 9.17, 9.61),
    ],
    ai: [
      draw("experience", 2.52, 3.17),
      draw("proof", 3.65, 4.35, { wideOnly: true }),
      draw("ticket-head", 4.75, 5.26),
      typeText("specialisation-value", 5.5, 6.04),
      typeText("backend-value", 6.8, 7.55),
      typeText("industries-value", 7.8, 8.55),
      typeText("next-value", 9.25, 9.68),
    ],
    qa: [check("experience", 5.67, 6.13), check("projects", 6.5, 6.91), check("ticket", 9.22, 9.83)],
  },
  steps: {
    // The name shows from the start, so only the paper under it fades in.
    paper: { sizeLabel: "none", fadeIn: false },
    name: { transformFrom: nameTransformFrom },
    // Each ink lands off its place on the side it leans to.
    "name-cyan": { overprintOffset: [-0.011, 0.025] },
    "name-magenta": { overprintOffset: [0.011, -0.02] },
    "name-yellow": { overprintOffset: [0.004, 0.03] },
    // The profile and its last row appear through their own effects, and are measured from above.
    ticket: { sizeLabel: "above", fadeIn: false, checkCorner: "top-right" },
    next: { sizeLabel: "above", fadeIn: false, enabledAfter: "next-value" },
  },
  effects: [
    { by: "frontend", step: "paper", at: [0.98, 1.2], style: { "--paper-opacity": ["0%", "100%"] } },
    { by: "frontend", step: "bio", at: [1.83, 1.87], style: { opacity: [0, 1] } },
    // The key plate of the name goes once the inks are in place. `CoverName` shows it from the
    // start, and the `place` keyframes in globals.css take it away when the scripts are late.
    { by: "design", step: "name", at: [5.4, 5.7], style: { "--key": ["100%", "0%"] } },
    // The plates of the proof target slide in from three sides, one after another.
    {
      by: "ai",
      selector: '[data-plate="cyan"]',
      at: [4.16, 5.24],
      style: { translate: ["-65px 42px", "0px 0px"] },
      ease: settle,
    },
    {
      by: "ai",
      selector: '[data-plate="magenta"]',
      at: [4.26, 5.34],
      style: { translate: ["0px -42px", "0px 0px"] },
      ease: settle,
    },
    {
      by: "ai",
      selector: '[data-plate="yellow"]',
      at: [4.36, 5.44],
      style: { translate: ["65px 42px", "0px 0px"] },
      ease: settle,
    },
    { by: "design", step: "next", at: [8.78, 9.2], style: { "--fill": ["0%", "100%"] } },
    { by: "architecture", step: "rule", at: [1, 1.24], style: { opacity: [0, 1] } },
    { by: "architecture", step: "ticket", at: [4.5, 4.73], style: { opacity: [0, 1] } },
    { by: "ai", step: "next", selector: "svg", at: [9.55, 9.75], style: { opacity: [0, 1] } },
  ],
  labels: {
    flip: [{ cursor: "architecture", after: 5.4, rightOf: 123 }],
    above: [
      { cursor: "qa", before: 8 },
      { cursor: "ai", after: 5.5 },
      { cursor: "architecture", after: 9 },
    ],
  },
  stretchLines: "name",
});

/** Marks an element of the cover as a step the cursors work on. */
export const coverStep = stepsOf(coverScenario);
