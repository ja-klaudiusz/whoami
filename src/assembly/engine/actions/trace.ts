import type { Action, Point } from "@/assembly/engine/actions/action";

/** How many stretches of the path the cursor goes along. */
const stretches = 60;

/**
 * The cursor goes along a path from its start to its end, and the path is drawn behind it. The
 * step is an SVG path with `pathLength="1"`, so a dash as long as the whole path draws it.
 */
export const traceAction: Action = {
  builds: true,
  prepare: ({ element, left, top, width, height }) => {
    if (!element.matches("path")) throw new Error(`The step ${element.dataset.step} is not a path to trace`);
    const path = element as SVGPathElement;
    const length = path.getTotalLength();
    const box = path.getBBox();
    const points = Array.from({ length: stretches + 1 }, (_, index): Point => {
      const point = path.getPointAtLength((length * index) / stretches);

      return { x: left + ((point.x - box.x) / box.width) * width, y: top + ((point.y - box.y) / box.height) * height };
    });

    return {
      at: (amount) => points[Math.round(amount * stretches)],
      render: ({ amount }) => {
        path.style.opacity = amount === 0 ? "0" : "1";
        path.style.strokeDasharray = "1";
        path.style.strokeDashoffset = String(1 - amount);
      },
    };
  },
};
