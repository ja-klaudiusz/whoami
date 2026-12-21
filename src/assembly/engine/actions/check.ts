import type { Action } from "@/assembly/engine/actions/action";

/** The cursor points at a corner of a finished step and frames all of it at once. */
export const checkAction: Action = {
  builds: false,
  prepare: ({ left, top, width, height, options }) => {
    const corner =
      options.checkCorner === "top-right" ? { x: left + width, y: top } : { x: left + width, y: top + height };
    return {
      at: () => corner,
      frame: { reach: () => 1, label: () => "✓ OK" },
    };
  },
};
