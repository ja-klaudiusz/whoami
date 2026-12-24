import { sizeLabel, type Action, type Point } from "@/assembly/engine/actions/action";
import { blend, ease, progress } from "@/assembly/engine/clock";
import { measureStretch } from "@/assembly/engine/lines";

// The parts of the task: the cursor scales the step up by the bottom right corner of its lines,
// turns it level from just outside their top right corner, and stretches them by the handle on
// their right side. In between, it moves from handle to handle.
const scaling = { from: 0, to: 0.3 };
const turning = { from: 0.38, to: 0.64 };
const stretching = { from: 0.72, to: 1 };
// How far outside the top right corner the cursor holds the step to turn it, in pixels.
const turnGrip = 18;

type Pose = Readonly<{ scale: number; turn: number; stretch: number }>;

// Where the cursor is on its way from one handle to the next, between two moments of the task.
function between(from: Point, to: Point, amount: number, start: number, end: number): Point {
  const way = ease(progress(amount, start, end));

  return { x: blend(from.x, to.x, way), y: blend(from.y, to.y, way) };
}

/**
 * The cursor takes the step in a transform frame, as in an image editor: it scales the step up
 * from its `transformFrom` by a corner, turns it level, and stretches its lines, each a span right
 * inside it, until the widest fills the step. The step shows all along.
 */
export const transformAction: Action = {
  builds: false,
  // The step is measured level and at its full size, whatever its styles start it from.
  clear: ({ style }) => {
    style.scale = "none";
    style.rotate = "none";
  },
  prepare: ({ element, left, top, width, height, options }) => {
    const { lines, scale: fullStretch } = measureStretch(element);

    if (!lines.length) throw new Error(`The step ${element.dataset.step} has no lines to transform`);
    const [fromScale, fromTurn] = options.transformFrom ?? [1, 0];
    const center = { x: left + width / 2, y: top + height / 2 };
    const poseAt = (amount: number): Pose => ({
      scale: blend(fromScale, 1, ease(progress(amount, scaling.from, scaling.to))),
      turn: blend(fromTurn, 0, ease(progress(amount, turning.from, turning.to))),
      // How much the lines widen, from their own width until the widest fills the step.
      stretch: blend(1, fullStretch, ease(progress(amount, stretching.from, stretching.to))),
    });
    // How much of the step the lines cover.
    const across = (pose: Pose) => pose.stretch / fullStretch;

    // Where a point of the step, given from the step's center, is in a pose.
    const place = ({ scale, turn }: Pose, x: number, y: number): Point => {
      const angle = (turn * Math.PI) / 180;

      return {
        x: center.x + scale * (x * Math.cos(angle) - y * Math.sin(angle)),
        y: center.y + scale * (x * Math.sin(angle) + y * Math.cos(angle)),
      };
    };

    // The handles the cursor holds, at the right edge of the lines.
    const linesRight = (pose: Pose) => -width / 2 + width * across(pose);
    const cornerHandle = (pose: Pose) => place(pose, linesRight(pose), height / 2);
    const turnHandle = (pose: Pose) => place(pose, linesRight(pose) + turnGrip, -height / 2 - turnGrip);
    const sideHandle = (pose: Pose) => place(pose, linesRight(pose), 0);

    return {
      at: (amount) => {
        const pose = poseAt(amount);

        if (amount <= scaling.to) return cornerHandle(pose);

        if (amount < turning.from) {
          return between(cornerHandle(pose), turnHandle(pose), amount, scaling.to, turning.from);
        }

        if (amount <= turning.to) return turnHandle(pose);

        return between(turnHandle(pose), sideHandle(pose), amount, turning.to, stretching.from);
      },
      render: ({ amount }) => {
        const pose = poseAt(amount);
        const isPlaced = amount === 1;

        // In place, the step's scale and turn are left to its own styles, as on a finished sheet.
        element.style.scale = isPlaced ? "" : String(pose.scale);
        element.style.rotate = isPlaced ? "" : `${pose.turn}deg`;
        element.style.setProperty("--stretch", String(pose.stretch));
      },
      frame: {
        reach: (amount) => poseAt(amount).scale,
        reachAcross: (amount) => {
          const pose = poseAt(amount);

          return pose.scale * across(pose);
        },
        shift: (amount) => {
          const topLeft = place(poseAt(amount), -width / 2, -height / 2);

          return { x: topLeft.x - left, y: topLeft.y - top };
        },
        turn: (amount) => poseAt(amount).turn,
        hasSideHandles: true,
        // While the step turns, the label shows its angle, to a tenth of a degree. Rounding first
        // keeps an angle just short of level from reading as "-0.0°".
        label: (frameWidth, frameHeight, amount) =>
          amount > turning.from && amount < turning.to
            ? `${(Math.round(poseAt(amount).turn * 10) / 10).toFixed(1)}°`
            : sizeLabel(frameWidth, frameHeight),
      },
    };
  },
};
