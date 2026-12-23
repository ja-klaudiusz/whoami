type Vector = readonly [number, number, number];

/**
 * One flat face of the chair, as drawn: its corners as SVG points, its color, and its corners in
 * view, across and down the drawing and in depth, larger nearer the viewer.
 */
export type Panel = Readonly<{ points: string; color: string; corners: readonly Vector[] }>;

/** The corners of each face of a box, out of its eight corners, in order around the face. */
const faces = [
  [0, 1, 3, 2],
  [4, 6, 7, 5],
  [0, 2, 6, 4],
  [1, 5, 7, 3],
  [2, 3, 7, 6],
  [0, 4, 5, 1],
] as const;

/**
 * Shades of each face, lit from above and the front: of the seat and the back, and of the frame.
 */
const blue = ["#132885", "#2959cc", "#10276e", "#224ab9", "#517fff", "#0d225f"];
const charcoal = ["#141414", "#222", "#333", "#444", "#555", "#131313"];

/**
 * The view: the middle of the picture, where the chair turns, how much the drawing is enlarged,
 * and the tilt of a view from a little above, as the sine and cosine of the angle it looks down
 * at.
 */
const view = { x: 210, y: 164, scale: 1.12, tiltSine: 0.34, tiltCosine: 0.94 };

/**
 * How far two parts may reach into each other and still count as only touching, in units of the
 * drawing.
 */
const touching = 0.5;
/**
 * How little a face may turn towards the viewer and still count as seen edge on, as a share of its
 * normal.
 */
const edgeOn = 0.001;
/**
 * How little two parts may cover each other in the drawing and still count as side by side, in its
 * units.
 */
const apart = 0.01;

type Part = Readonly<{
  /**
   * The eight corners in view: across and down the drawing, and the depth, larger nearer the
   * viewer.
   */
  corners: readonly Vector[];
  /** The faces turned towards the viewer, with their colors. */
  shown: readonly Panel[];
}>;

const minus = (a: Vector, b: Vector): Vector => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/**
 * Whether `front` covers `back` where they overlap. The parts of the chair touch but never reach
 * into each other, so the plane of a face of one of them always lies between them, and the part on
 * the viewer's side of it is the nearer one.
 */
function isInFront(front: Part, back: Part) {
  const separatingPlanes = (
    [
      [back, front],
      [front, back],
    ] as const
  ).flatMap(([own, other]) =>
    faces.flatMap((face) => {
      const [a, b, , d] = face.map((corner) => own.corners[corner]);
      // The view mirrors the box, so with its corners in this order every face points out of the
      // box.
      const normal = cross(minus(b, a), minus(d, a));
      const length = Math.hypot(...normal);
      const isOutside = other.corners.every((corner) => dot(normal, minus(corner, a)) / length >= -touching);

      // A plane seen edge on leaves the two side by side, and tells neither from the other.
      return isOutside && Math.abs(normal[2]) / length > edgeOn ? [{ isOtherNearer: normal[2] > 0, own }] : [];
    }),
  );
  const [{ isOtherNearer, own }] = separatingPlanes;

  return own === back ? isOtherNearer : !isOtherNearer;
}

/**
 * Whether two parts cover each other somewhere in the drawing. Each is drawn as the outline of a
 * box, whose sides run along its three edges, so the two are apart only when a line across one of
 * those edges sets them apart.
 */
function overlaps(a: Part, b: Part) {
  const range = ({ corners }: Part, [x, y]: readonly [number, number]) => {
    const values = corners.map((corner) => corner[0] * x + corner[1] * y);

    return [Math.min(...values), Math.max(...values)];
  };

  return [a, b].every(({ corners: [origin, ...rest] }) =>
    [rest[0], rest[1], rest[3]].every((corner) => {
      // The chair is seen from a little above, so no edge is seen end on, as a point.
      const length = Math.hypot(corner[0] - origin[0], corner[1] - origin[1]);
      const across = [(origin[1] - corner[1]) / length, (corner[0] - origin[0]) / length] as const;
      const [aFrom, aTo] = range(a, across);
      const [bFrom, bTo] = range(b, across);

      return aTo - bFrom > apart && bTo - aFrom > apart;
    }),
  );
}

/**
 * The faces of the chair turned by `angle` degrees, in an orthographic view from a little above,
 * in the order they are drawn: the parts behind first, so that nearer ones cover them. The chair
 * is made of boxes, each with eight corners and six faces, of which only those turned towards the
 * viewer are drawn.
 */
export function chairPanels(angle: number): Panel[] {
  const radians = (angle * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const parts: Part[] = [];

  // A box stands at its middle, `x` to the right, `y` up and `z` to the front, and is `width`,
  // `height` and `length` across those. `lean` moves its top that far to the front and its bottom
  // as far back, and `spread` its top to the right and its bottom to the left, so that it slants.
  function box([x, y, z]: Vector, [width, height, length]: Vector, palette = blue, lean = 0, spread = 0) {
    const corners = Array.from({ length: 8 }, (_, index): Vector => {
      const side = index & 1 ? 1 : -1;
      const up = index & 2 ? 1 : -1;
      const front = index & 4 ? 1 : -1;
      const across = x + (width * side) / 2 + up * spread;
      const high = y + (height * up) / 2;
      const deep = z + (length * front) / 2 + up * lean;
      const depth = cos * deep - sin * across;

      return [
        view.x + view.scale * (cos * across + sin * deep),
        view.y + view.scale * (view.tiltSine * depth - view.tiltCosine * high),
        view.tiltCosine * depth + view.tiltSine * high,
      ];
    });
    const shown = faces.flatMap((face, index) => {
      const [a, b, c] = face.map((corner) => corners[corner]);
      const facing = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

      if (facing <= 0) return [];
      const points = face.map((corner) => `${corners[corner][0].toFixed(2)},${corners[corner][1].toFixed(2)}`);

      return [{ points: points.join(" "), color: palette[index], corners: face.map((corner) => corners[corner]) }];
    });

    parts.push({ corners, shown });
  }

  for (const side of [-1, 1]) {
    // The legs stand under the seat.
    for (const front of [-1, 1]) box([side * 55, -68.5, front * 45], [9, 101, 10], charcoal, -front * 6, -side * 6);
    // The posts of the back stand on the seat, and lean back as they rise.
    box([side * 52, 48.25, -53], [8, 104.5, 8], charcoal, -8);
    // Each arm rests on a support that stands on the seat, and ends at the front of the post.
    box([side * 55, 12, 1], [7, 32, 7], charcoal);
    box([side * 55, 32, 2.8], [14, 8, 97.4], blue);
  }

  box([0, -11, 0], [122, 14, 102]);
  // The slats of the back run through its posts, flush with their fronts, and lean with them. Each
  // is drawn in three pieces, between the posts and out past them, so that no part reaches into
  // another.
  const postLean = -8 / 52.25;

  for (let slat = 0; slat < 5; slat++) {
    const high = 31 + slat * 18;
    const postFront = -49 + (high - 48.25) * postLean;

    for (const [from, to] of [
      [-60.5, -56],
      [-48, 48],
      [56, 60.5],
    ]) {
      box([(from + to) / 2, high, postFront - 3.5], [to - from, 15, 7], blue, 7.5 * postLean);
    }
  }

  // Each part is drawn after every part it covers.
  const covered = parts.map((part) =>
    parts.filter((other) => other !== part && overlaps(part, other) && isInFront(part, other)),
  );
  const drawn = new Set<Part>();

  const draw = (part: Part, path: ReadonlySet<Part>) => {
    if (drawn.has(part) || path.has(part)) return;
    for (const other of covered[parts.indexOf(part)]) draw(other, new Set([...path, part]));
    drawn.add(part);
  };

  for (const part of parts) draw(part, new Set());

  return [...drawn].flatMap(({ shown }) => shown);
}
