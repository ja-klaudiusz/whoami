import type { Action } from "@/assembly/engine/actions/action";

// The cursor holds the step by this point near its top right corner.
const grip = { x: 0.8, y: 0.25 };

/**
 * How far the step still is from its place, from 1 to 0. It arrives before the task ends, and the
 * cursor lets go.
 */
const distanceAt = (amount: number) => Math.pow(1 - Math.min(1, amount / 0.72), 2);

/** The cursor carries the step in from above, smaller and faint, and puts it in its place. */
export const pasteAction: Action = {
  builds: true,
  clear: ({ style }) => {
    style.translate = "";
    style.scale = "";
  },
  prepare: ({ element, left, top, width, height }) => {
    element.style.transformBox = "fill-box";
    element.style.transformOrigin = `${grip.x * 100}% ${grip.y * 100}%`;

    return {
      at: (amount) => {
        const distance = distanceAt(amount);

        return { x: left + width * (grip.x - distance * 0.12), y: top + height * (grip.y - distance * 0.24) };
      },
      render: ({ amount }) => {
        const distance = distanceAt(amount);
        const isMoving = amount > 0 && distance > 0;

        element.style.opacity = String(Math.min(1, amount * 5));
        element.style.translate = isMoving ? `${-12 * distance}% ${-24 * distance}%` : "";
        element.style.scale = isMoving ? String(1 - distance * 0.24) : "";
      },
      frame: { from: 0.54, reach: () => 1, label: () => "⌘ V" },
    };
  },
};
