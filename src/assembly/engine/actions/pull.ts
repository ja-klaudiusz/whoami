import { announce, placeOnSheet, type Action, type Point } from "@/assembly/engine/actions/action";
import { pullEvent } from "@/assembly/scenario";

/** How many stretches of the path the cursor goes along. */
const stretches = 60;

/**
 * The cursor pulls a part of a picture along the path of the step, an unseen SVG path, and the
 * picture follows. The step gets `pullEvent` whenever the pull moves on, with how far along the
 * path the cursor is, as a share of its length.
 */
export const pullAction: Action = {
  builds: false,
  prepare: ({ element, origin }) => {
    const picture = element instanceof SVGElement ? element.ownerSVGElement : null;

    if (!element.matches("path") || !picture) {
      throw new Error(`The step ${element.dataset.step} is not a path to pull along`);
    }

    const path = element as SVGPathElement;
    const length = path.getTotalLength();
    const place = placeOnSheet(picture, origin);
    const points = Array.from({ length: stretches + 1 }, (_, index): Point => {
      const point = path.getPointAtLength((length * index) / stretches);

      return place(point.x, point.y);
    });

    return {
      // Between the points it knows, the cursor goes straight, so it keeps up with the part it
      // pulls.
      at: (amount) => {
        const stretch = Math.min(stretches - 1, Math.floor(amount * stretches));
        const along = amount * stretches - stretch;
        const [from, to] = [points[stretch], points[stretch + 1]];

        return { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
      },
      render: announce(element, pullEvent),
    };
  },
};
