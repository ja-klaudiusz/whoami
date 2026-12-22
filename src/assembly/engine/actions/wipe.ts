import type { Action } from "@/assembly/engine/actions/action";

/** The cursor sweeps across the step from left to right, and the step shows behind it. */
export const wipeAction: Action = {
  builds: true,
  prepare: ({ element, left, top, width, height }) => ({
    at: (amount) => ({ x: left + width * amount, y: top + height / 2 }),
    render: ({ amount }) => {
      element.style.opacity = amount === 0 ? "0" : "1";
      element.style.clipPath = amount === 1 ? "none" : `inset(0 ${(1 - amount) * 100}% 0 0) fill-box`;
    },
  }),
};
