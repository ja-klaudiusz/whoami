import { controlSelector, type Action } from "@/assembly/engine/actions/action";

/**
 * The cursor points at a corner of a finished step and frames all of it at once. A control shows
 * as under the pointer while it is checked, marked with `data-checking`.
 */
export const checkAction: Action = {
  builds: false,
  prepare: ({ element, left, top, width, height, options }) => {
    const corner =
      options.checkCorner === "top-right" ? { x: left + width, y: top } : { x: left + width, y: top + height };

    return {
      at: () => corner,
      render: element.matches(controlSelector)
        ? ({ amount }) => element.toggleAttribute("data-checking", amount > 0 && amount < 1)
        : undefined,
      frame: { reach: () => 1, label: () => "✓ OK" },
    };
  },
};
