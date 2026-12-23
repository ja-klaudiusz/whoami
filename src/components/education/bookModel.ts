/** A point of the picture, in the units of its view box. */
export type Point = readonly [number, number];

/** The book turns about the middle of the picture. */
const centre = { x: 270, y: 220 };

const clamp = (share: number) => Math.max(0, Math.min(1, share));
/**
 * Rounds a measure of the picture to hundredths, enough for its drawing, and never to minus zero.
 */
const round = (measure: number) => Math.round(measure * 100) / 100 + 0;

/** Eases a share in and out, and holds it at 0 below and at 1 above. */
export const smooth = (share: number) => clamp(share) ** 2 * (3 - 2 * clamp(share));
const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** Turns a point by `angle` degrees about the middle of the picture, and lifts it by `lift`. */
function rotate([x, y]: Point, angle: number, lift = 0): Point {
  const radians = (angle * Math.PI) / 180;
  const [dx, dy] = [x - centre.x, y - centre.y];

  return [
    centre.x + dx * Math.cos(radians) - dy * Math.sin(radians),
    centre.y + lift + dx * Math.sin(radians) + dy * Math.cos(radians),
  ];
}

/** How the book lies as it folds into a cap: it tilts the other way and hops on the way. */
export function pose(folded: number) {
  const hop = Math.sin(Math.PI * folded);

  return { angle: round(-7 + 12 * folded + 3 * hop), lift: round(-18 * hop) };
}

/** The top corner of the page that turns, a share of the way through its turn. */
export function pageCorner(turned: number): Point {
  return [270 + 190 * Math.cos(turned * Math.PI), 92 - 55 * Math.sin(turned * Math.PI)];
}

/**
 * The outline of one half of the book, to the left (-1) or right (1), from open (0) to folded into
 * a cap (1).
 */
export function wing(side: -1 | 1, folded: number) {
  const at = (x: number, y: number) => `${round(270 + x * side)} ${round(y)}`;
  const width = mix(194, 229, folded);
  const top = mix(119, 65, folded);
  const bottom = mix(352, 255, folded);
  const outerTop = mix(92, 160, folded);
  const outerBottom = mix(325, 160, folded);
  const bend = 31 * (1 - folded);

  return `M270 ${round(top)} Q${at(width * 0.46, (top + outerTop) / 2 - bend)} ${at(width, outerTop)} L${at(width, outerBottom)} Q${at(width * 0.46, (bottom + outerBottom) / 2 - bend)} 270 ${round(bottom)}Z`;
}

/** The outline of a page, a share of the way through its turn. */
export function leaf(turned: number) {
  const height = Math.sin(turned * Math.PI);
  const [x, y] = pageCorner(turned);
  const control = round(270 + (x - 270) * 0.45 + 24 * height);

  return `M270 119Q${control} ${round(75 - 58 * height)} ${round(x)} ${round(y)}v233Q${control} ${round(306 - 56 * height)} 270 352Z`;
}

/** How many stretches a path a cursor pulls along is made of. */
const samples = 60;

/**
 * The path a cursor pulls along as a part of the book moves from 0 to 1, and how far that part has
 * moved once the cursor is a share of the way along the path: the cursor goes along the path at an
 * even pace, the part does not.
 */
function track(point: (moved: number) => Point) {
  const points = Array.from({ length: samples + 1 }, (_, index) => point(index / samples));
  const distances = points.map(() => 0);

  for (let index = 1; index <= samples; index++) {
    const [[x1, y1], [x2, y2]] = [points[index - 1], points[index]];

    distances[index] = distances[index - 1] + Math.hypot(x2 - x1, y2 - y1);
  }

  return {
    d: `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L")}`,
    moved: (share: number) => {
      const distance = clamp(share) * distances[samples];
      // The whole length is among the distances, so some distance always reaches as far.
      const index = distances.findIndex((reached) => reached >= distance);

      if (index === 0) return 0;
      const [from, to] = [distances[index - 1], distances[index]];

      return (index - 1 + (distance - from) / (to - from)) / samples;
    },
  };
}

const opening = (side: -1 | 1) => track((moved) => rotate([270 + side * 194 * (0.08 + 0.92 * moved), 214], -7));
const folding = (side: -1 | 1) =>
  track((moved) => {
    const { angle, lift } = pose(moved);

    return rotate([270 + side * mix(194, 229, moved), mix(325, 160, moved)], angle, lift);
  });

/** The paths the cursors pull the parts of the book along, by the name of their step. */
export const tracks = {
  "open-left": opening(-1),
  "open-right": opening(1),
  page: track((moved) => rotate(pageCorner(moved), -7)),
  "fold-left": folding(-1),
  "fold-right": folding(1),
  cord: track((moved) => rotate([270 + 156 * moved, 160 + 65 * moved], 5)),
  tassel: track((moved) => rotate([426 + 8 * moved, 225 + 102 * moved], 5)),
};

export type Pull = keyof typeof tracks;

/** The names of the pulls, in the order of their paths in the picture. */
export const pulls = Object.keys(tracks) as Pull[];

/** How far the tassel swings, in degrees, a number of seconds after it drops, as it settles. */
export const swingAt = (seconds: number) => -5 + 39 * Math.exp(-3.15 * seconds) * Math.sin(11 * seconds);
