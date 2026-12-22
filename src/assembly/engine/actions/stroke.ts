import type { Action, Point } from "@/assembly/engine/actions/action";

/** Each copy of the line starts this share of the pen's time after the copy before it. */
const lag = 0.06;
/** The pen starts and ends each stretch slowly. */
const ease = (time: number) => (1 - Math.cos(Math.PI * time)) / 2;
const clamp = (share: number) => Math.min(1, Math.max(0, share));

/** The corners of a line made of straight stretches, written as `M` and the points of at least two corners. */
function cornersOf(line: SVGPathElement, step: string | undefined): Point[] {
  const data = line.getAttribute("d")?.trim() ?? "";
  const coordinates = data.slice(1).trim();
  const numbers = /^M[\d\s.,-]+$/.test(data) ? coordinates.split(/[\s,]+/).map(Number) : [];
  if (numbers.length < 4 || numbers.length % 2 || numbers.some(Number.isNaN)) {
    throw new Error(`The line of the step ${step} is not made of straight stretches`);
  }

  return Array.from({ length: numbers.length / 2 }, (_, index) => ({
    x: numbers[index * 2],
    y: numbers[index * 2 + 1],
  }));
}

/**
 * The cursor draws the line of the step with a pen, one stretch after another, each in as much time as any other, and
 * slows down at each corner. The step holds copies of the line, each an SVG path with `pathLength="1"`, and each copy
 * follows a moment behind the one before it; the cursor draws the first.
 */
export const strokeAction: Action = {
  builds: true,
  prepare: ({ element, origin }) => {
    const lines = [...element.querySelectorAll("path")];
    const picture = element instanceof SVGElement ? element.ownerSVGElement : null;
    if (!lines.length || !picture)
      throw new Error(`The step ${element.dataset.step} has no lines in a picture to draw`);

    const corners = cornersOf(lines[0], element.dataset.step);
    const lengths = corners
      .slice(1)
      .map((corner, index) => Math.hypot(corner.x - corners[index].x, corner.y - corners[index].y));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    const box = picture.getBoundingClientRect();
    const scale = box.width / Number(picture.getAttribute("viewBox")?.split(/[\s,]+/)[2]);

    // Where the pen of a copy is: the stretch it draws, and how far along it, from 0 to 1. The first copy ends before
    // the last one does.
    const penOf = (amount: number, copy: number) => {
      const time = clamp(amount * (1 + lag * (lines.length - 1)) - copy * lag) * lengths.length;
      const stretch = Math.min(lengths.length - 1, Math.floor(time));
      return { stretch, along: ease(time - stretch) };
    };
    // How far a copy of the line is drawn, as a share of its length.
    const drawn = (amount: number, copy: number) => {
      const { stretch, along } = penOf(amount, copy);
      const before = lengths.slice(0, stretch).reduce((sum, length) => sum + length, 0);
      return (before + along * lengths[stretch]) / total;
    };

    return {
      at: (amount) => {
        const { stretch, along } = penOf(amount, 0);
        const [from, to] = [corners[stretch], corners[stretch + 1]];
        const point = { x: from.x + (to.x - from.x) * along, y: from.y + (to.y - from.y) * along };
        return { x: box.left - origin.left + point.x * scale, y: box.top - origin.top + point.y * scale };
      },
      render: ({ amount }) => {
        element.style.opacity = amount === 0 ? "0" : "1";
        lines.forEach((line, copy) => {
          line.style.strokeDasharray = "1";
          line.style.strokeDashoffset = String(1 - drawn(amount, copy));
        });
      },
    };
  },
};
