import type { Action } from "@/assembly/engine/actions/action";

// The cursor holds over the middle of the step, a little right of and above its center.
const hold = { x: 0.55, y: 0.45 };

/**
 * The cursor holds still over the step while it takes on its new color. The step mixes its two
 * colors by `--recolor`, from 0 for the old one to 1 for the new one, which it shows without the
 * cursors.
 */
export const recolorAction: Action = {
  builds: false,
  prepare: ({ element, left, top, width, height }) => ({
    at: () => ({ x: left + width * hold.x, y: top + height * hold.y }),
    render: ({ amount }) => {
      element.style.setProperty("--recolor", String(amount));
    },
  }),
};
