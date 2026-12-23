import { cubicBezier } from "framer-motion";

import { settle } from "@/assembly/scenario";

/** The easing of the cursors' moves and frames. */
export const ease = cubicBezier(...settle);

/** How far `time` has moved from `start` to `end`, between 0 and 1. */
export function progress(time: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (time - start) / (end - start)));
}

export function blend(from: number, to: number, amount: number) {
  return from + (to - from) * amount;
}

type Step = Readonly<{
  start: number;
  end: number;
  top: number;
  height: number;
  // Positions are relative to the sheet, so a paragraph typed in part stops at a real line.
  lines?: readonly Readonly<{ y: number; height: number }>[];
}>;

/** How long a cursor takes to leave the sheet after its last step. */
export const leaveSeconds = 0.51;

/**
 * The time a cursor may reach while `bottom` is the lowest visible point of the sheet.
 * A cursor moves on to a step only once the step is in view.
 */
export function visibleUntil(steps: readonly Step[], bottom: number) {
  let previous = 0;

  for (const { start, end, top, height, lines } of steps) {
    const visible = bottom - top;

    if (visible < Math.min(height, 12)) {
      return Math.max(previous ? previous + 0.18 : 0, start - 0.4);
    }

    if (visible < height && lines) {
      const firstHidden = lines.findIndex((line) => line.y + line.height * 0.65 > bottom);

      if (firstHidden >= 0) {
        return start + (Math.max(0, firstHidden - 1) / Math.max(1, lines.length - 1)) * (end - start);
      }
    }

    previous = end;
  }

  return previous + leaveSeconds;
}

/** Only elapsed time moves a cursor forward, and never past its limit. */
export function advance(current: number, limit: number, seconds: number) {
  return Math.max(current, Math.min(limit, current + seconds));
}
