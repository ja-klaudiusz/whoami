import type { Action } from "@/assembly/engine/actions/action";
import { turnEvent } from "@/assembly/scenario";

/** Where the drag starts across the step and how far it goes, as shares of its width. */
const drag = { from: 0.2, across: 0.6 };
/** How high the arc runs at its ends and how much higher in its middle, as shares of the step's height. */
const arc = { level: 0.48, rise: 0.07 };

/**
 * The cursor drags across the step in a low arc, and the step turns as it goes. The step turns itself: it listens to
 * `turnEvent`, which comes whenever the turn moves on.
 */
export const turnAction: Action = {
  builds: false,
  prepare: ({ element, left, top, width, height }) => {
    let turned: number | undefined;
    return {
      at: (amount) => ({
        x: left + width * (drag.from + drag.across * amount),
        y: top + height * (arc.level - arc.rise * Math.sin(Math.PI * amount)),
      }),
      render: ({ amount }) => {
        if (amount === turned) return;
        turned = amount;
        element.dispatchEvent(new CustomEvent(turnEvent, { detail: amount }));
      },
    };
  },
};
