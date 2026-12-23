import type { Action } from "@/assembly/engine/actions/action";

/** Where across the step the cursor runs down, as a share of its width. */
const edge = 0.87;

/**
 * The cursor runs down the step near its right edge, and the step comes out above it, as from a
 * printer.
 */
export const printAction: Action = {
  builds: true,
  prepare: ({ element, left, top, width, height }) => ({
    at: (amount) => ({ x: left + width * edge, y: top + height * amount }),
    render: ({ amount }) => {
      element.style.opacity = amount === 0 ? "0" : "1";
      element.style.clipPath = amount === 1 ? "none" : `inset(0 0 ${(1 - amount) * 100}% 0) fill-box`;
    },
  }),
};
