import type { Action } from "@/assembly/engine/actions/action";
import { ease, progress } from "@/assembly/engine/clock";

/** The cursor drags a frame from the top left corner of the step to its bottom right one, and the step fades in. */
export const drawAction: Action = {
  builds: true,
  prepare: ({ element, left, top, width, height, end, options }) => ({
    at: (amount) => {
      const reach = ease(amount);
      return { x: left + width * reach, y: top + height * reach };
    },
    // A step that an effect shows keeps its own opacity.
    render:
      options.fadeIn === false
        ? undefined
        : ({ time }) => {
            element.style.opacity = String(progress(time, end - 0.1, end + 0.12));
          },
    frame: {
      reach: ease,
      label: (frameWidth, frameHeight) => `${Math.round(frameWidth)} × ${Math.round(frameHeight)}`,
    },
  }),
};
