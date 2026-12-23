import type { Action } from "@/assembly/engine/actions/action";
import { ease, progress } from "@/assembly/engine/clock";

// The copy shows up over the step before it, and then slides to its own place.
const showsUpUntil = 0.25;
// The cursor holds the copy near its top right corner, a little below its edge.
const grip = { x: 0.8, belowPx: 12 };

/** A part of a box in percent; a step without a box, as when it is not laid out, does not move. */
const share = (part: number, whole: number) => (whole ? (part / whole) * 100 : 0);

/**
 * The cursor pastes a copy of the step before it in the markup over that step, and slides it to its own place. The
 * move is in percent of the step's own box, so it holds in an illustration too.
 */
export const slideAction: Action = {
  builds: true,
  clear: ({ style }) => {
    style.translate = "";
  },
  prepare: ({ element, left, top, width }) => {
    const before = element.previousElementSibling;

    if (!before?.matches("[data-step]"))
      throw new Error(`The step ${element.dataset.step} has no step before it to slide from`);
    const own = element.getBoundingClientRect();
    const from = before.getBoundingClientRect();
    const shift = { x: from.left - own.left, y: from.top - own.top };

    element.style.transformBox = "fill-box";
    const away = (amount: number) => 1 - ease(progress(amount, showsUpUntil, 1));

    return {
      at: (amount) => ({
        x: left + width * grip.x + shift.x * away(amount),
        y: top + grip.belowPx + shift.y * away(amount),
      }),
      render: ({ amount }) => {
        element.style.opacity = amount > 0 ? "1" : "0";
        const distance = away(amount);

        element.style.translate =
          amount > 0 && distance > 0
            ? `${share(shift.x, own.width) * distance}% ${share(shift.y, own.height) * distance}%`
            : "";
      },
      frame: { from: showsUpUntil, reach: () => 1, label: () => "⌘ V" },
    };
  },
};
