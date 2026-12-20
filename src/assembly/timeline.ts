type Action = "draw" | "type" | "select";

export type Task = Readonly<{
  step: string;
  action: Action;
  start: number;
  end: number;
}>;

const task =
  (action: Action) =>
  (step: string, start: number, end: number): Task => ({ step, action, start, end });

const draw = task("draw");
const type = task("type");
const select = task("select");

/**
 * The order in which the cursors assemble the cover, in seconds from the moment it appears.
 * Each track belongs to one cursor, and the tracks run side by side.
 * The profile rows are numbered from the first fact, and the last row is the link to the next section.
 */
export function coverTimeline(isWide: boolean): Task[][] {
  return [
    [draw("paper", 0.24, 1.08), type("bio", 1.85, 5.25), type("value1", 6.15, 6.51), type("value3", 7.72, 8.35)],
    [
      draw("name", 1.11, 1.76),
      draw("projects", 2.52, 3.17),
      // The proof target is hidden on narrow screens, so nobody draws it there.
      ...(isWide ? [draw("proof", 3.65, 4.35)] : []),
      draw("ticket-head", 4.75, 5.26),
      draw("next", 8.5, 9.12),
    ],
    [
      type("role", 1.33, 2.52),
      draw("experience", 2.99, 3.66),
      draw("ticket", 4.02, 4.58),
      type("label0", 5.49, 5.89),
      type("label1", 6.18, 6.73),
      type("label2", 7, 7.27),
      type("label3", 7.61, 7.96),
      type("label4", 8.05, 8.42),
      type("label5", 9.17, 9.61),
    ],
    [type("value0", 5.5, 6.04), type("value2", 6.8, 7.55), type("value4", 7.8, 8.55), type("value5", 9.25, 9.68)],
    [select("projects", 5.67, 6.13), select("experience", 6.5, 6.91), select("ticket", 9.22, 9.83)],
  ];
}
