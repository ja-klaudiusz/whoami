import type { Action } from "@/assembly/engine/actions/action";

/**
 * The cursor crosses the step from its bottom right corner to its top left one, and the step gives
 * way like a button.
 */
export const tapAction: Action = {
  builds: true,
  clear: ({ style }) => {
    style.transform = "";
  },
  prepare: ({ element, left, top, width, height }) => {
    element.style.transformBox = "fill-box";
    element.style.transformOrigin = "center";

    return {
      at: (amount) => ({ x: left + width * (1 - amount), y: top + height * (1 - amount) }),
      render: ({ amount }) => {
        element.style.opacity = String(Math.min(1, amount * 2));
        element.style.transform = amount === 0 || amount === 1 ? "" : `scale(${1 - 0.16 * Math.sin(amount * Math.PI)})`;
      },
    };
  },
};
