import type { Action } from "@/assembly/engine/actions/action";

/**
 * Where across the step the cursor holds it, as a share of its width: it moves a little as the
 * step comes out.
 */
const grip = { from: 0.88, to: 0.8 };

/**
 * The cursor pulls the step out of a slot above it, as a printer feeds paper: its bottom edge
 * comes out first, and its top edge stays in the slot. The move is in percent of the step's own
 * box, so it holds in an illustration too.
 */
export const feedAction: Action = {
  builds: true,
  clear: ({ style }) => {
    style.translate = "";
  },
  prepare: ({ element, left, top, width, height }) => {
    element.style.transformBox = "fill-box";

    return {
      at: (amount) => ({ x: left + width * (grip.from - amount * (grip.from - grip.to)), y: top + height * amount }),
      render: ({ amount }) => {
        const hiddenPercent = (1 - amount) * 100;

        element.style.opacity = amount === 0 ? "0" : "1";
        element.style.translate = amount > 0 && amount < 1 ? `0 -${hiddenPercent}%` : "";
        element.style.clipPath = amount < 1 ? `inset(${hiddenPercent}% 0 0 0) fill-box` : "none";
      },
    };
  },
};
