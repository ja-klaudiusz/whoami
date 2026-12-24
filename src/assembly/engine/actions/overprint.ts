import type { Action } from "@/assembly/engine/actions/action";
import { ease, progress } from "@/assembly/engine/clock";

// The cursor holds the copy by this point, a little above the middle of its left half.
const grip = { x: 0.32, y: 0.4 };
// Where a copy lands by default, in parts of its width and height.
const defaultOffset = [0.01, 0.03] as const;
// The part of the task in which the cursor drags the copy into place, after it has pasted it.
const drag = { from: 0.24, to: 0.92 };

/**
 * The cursor pastes a copy of the step a little off its place, and drags it into its place in a
 * frame, as an ink plate is brought into register.
 */
export const overprintAction: Action = {
  builds: true,
  clear: ({ style }) => {
    style.transform = "";
  },
  prepare: ({ element, left, top, width, height, options }) => {
    const [offsetX, offsetY] = options.overprintOffset ?? defaultOffset;

    // How far the copy still is from its place, in pixels.
    const offAt = (amount: number) => {
      const away = 1 - ease(progress(amount, drag.from, drag.to));

      return { x: width * offsetX * away, y: height * offsetY * away };
    };

    return {
      at: (amount) => {
        const off = offAt(amount);

        return { x: left + width * grip.x + off.x, y: top + height * grip.y + off.y };
      },
      render: ({ amount }) => {
        const off = offAt(amount);

        element.style.opacity = amount > 0 ? "1" : "0";
        // By `transform`, which adds to the `translate` of the step's own styles, such as the
        // offset of an ink plate.
        element.style.transform = amount > 0 && amount < 1 ? `translate(${off.x}px, ${off.y}px)` : "";
      },
      frame: { reach: () => 1, shift: offAt, label: () => "⌘ V" },
    };
  },
};
