import { check, defineScenario, draw, settle, stepsOf, typeText } from "@/assembly";

/** How the cursors assemble the cover, in seconds from the moment it appears. */
export const coverScenario = defineScenario({
  cursors: {
    frontend: [
      draw("paper", 0.24, 1.08),
      typeText("bio", 1.85, 5.25),
      typeText("frontend-value", 6.15, 6.51),
      typeText("quality-value", 7.72, 8.35),
    ],
    design: [
      draw("name", 1.11, 1.76),
      draw("projects", 2.52, 3.17),
      draw("proof", 3.65, 4.35, { wideOnly: true }),
      draw("ticket-head", 4.75, 5.26),
      draw("next", 8.5, 9.12),
    ],
    architecture: [
      typeText("role", 1.33, 2.52),
      draw("experience", 2.99, 3.66),
      draw("ticket", 4.02, 4.58),
      typeText("specialisation-label", 5.49, 5.89),
      typeText("frontend-label", 6.18, 6.73),
      typeText("backend-label", 7, 7.27),
      typeText("quality-label", 7.61, 7.96),
      typeText("industries-label", 8.05, 8.42),
      typeText("next-label", 9.17, 9.61),
    ],
    ai: [
      typeText("specialisation-value", 5.5, 6.04),
      typeText("backend-value", 6.8, 7.55),
      typeText("industries-value", 7.8, 8.55),
      typeText("next-value", 9.25, 9.68),
    ],
    qa: [check("projects", 5.67, 6.13), check("experience", 6.5, 6.91), check("ticket", 9.22, 9.83)],
  },
  steps: {
    paper: { sizeLabel: "none" },
    // The profile and its last row appear through their own effects, and are measured from above.
    ticket: { sizeLabel: "above", fadeIn: false, checkCorner: "top-right" },
    next: { sizeLabel: "above", fadeIn: false, enabledAfter: "next-value" },
  },
  effects: [
    { by: "frontend", step: "bio", at: [1.83, 1.87], style: { opacity: [0, 1] } },
    // The inks of the name settle into register.
    { by: "design", step: "name", at: [1.56, 2.3], style: { "--offset": ["0.066em", "0.014em"] }, ease: settle },
    // The plates of the proof target slide in from three sides, one after another.
    {
      by: "design",
      selector: '[data-plate="cyan"]',
      at: [4.16, 5.24],
      style: { translate: ["-65px 42px", "0px 0px"] },
      ease: settle,
    },
    {
      by: "design",
      selector: '[data-plate="magenta"]',
      at: [4.26, 5.34],
      style: { translate: ["0px -42px", "0px 0px"] },
      ease: settle,
    },
    {
      by: "design",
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
