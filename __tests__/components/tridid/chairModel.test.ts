import { describe, expect, it } from "vitest";

import { chairPanels } from "@/components/tridid/chairModel";

/** The corners of a face, as numbers. */
const cornersOf = (points: string) => points.split(" ").map((point) => point.split(",").map(Number));

/** The middle of the drawing across, halfway between its leftmost and rightmost corners. */
const middleOf = (panels: ReturnType<typeof chairPanels>) => {
  const xs = panels.flatMap(({ points }) => cornersOf(points).map(([x]) => x));

  return (Math.min(...xs) + Math.max(...xs)) / 2;
};

describe("chairPanels", () => {
  it.each([-180, -130, -90, -55, 0, 28, 90, 150])(
    "draws only the faces turned towards the viewer, as four corners inside the picture, at %i°",
    (angle) => {
      const panels = chairPanels(angle);

      expect(panels.length).toBeGreaterThan(20);

      for (const { points } of panels) {
        const corners = cornersOf(points);

        expect(corners).toHaveLength(4);

        for (const [x, y] of corners) {
          expect(x).toBeGreaterThan(0);
          expect(x).toBeLessThan(420);
          expect(y).toBeGreaterThan(0);
          expect(y).toBeLessThan(340);
        }
      }
    },
  );

  it("turns the chair around its middle", () => {
    expect(middleOf(chairPanels(0))).toBeCloseTo(210, 0);
    expect(middleOf(chairPanels(180))).toBeCloseTo(210, 0);
  });

  it("draws the face nearest the viewer on top everywhere, from every side", () => {
    type Corner = readonly number[];

    // Whether (x, y) is inside the face: on the same side of each of its edges.
    const isInside = (corners: readonly Corner[], x: number, y: number) => {
      let sides = 0;

      for (const [index, [ax, ay]] of corners.entries()) {
        const [bx, by] = corners[(index + 1) % corners.length];

        sides += Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax));
      }

      return Math.abs(sides) === corners.length;
    };

    // The depth of the plane of a face where it is drawn at (x, y).
    const depthAt = ([a, b, c]: readonly Corner[], x: number, y: number) => {
      const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const [nx, ny, nz] = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];

      return a[2] - (nx * (x - a[0]) + ny * (y - a[1])) / nz;
    };

    const wrong: string[] = [];

    // Every 10°, and the angles at which faces are seen most nearly edge on.
    for (const angle of [...Array.from({ length: 36 }, (_, index) => index * 10 - 180), 92.7, 94, -94]) {
      const panels = chairPanels(angle).map(({ corners }) => {
        const xs = corners.map(([x]) => x);
        const ys = corners.map(([, y]) => y);

        return { corners, box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] };
      });

      for (let y = 21; y < 330; y += 3) {
        for (let x = 61; x < 360; x += 3) {
          let nearest = -Infinity;
          let top = -Infinity;

          for (const { corners, box } of panels) {
            if (x < box[0] || x > box[1] || y < box[2] || y > box[3] || !isInside(corners, x, y)) continue;
            top = depthAt(corners, x, y);
            nearest = Math.max(nearest, top);
          }

          // A face drawn on top lies at most where it touches the nearest one.
          if (nearest - top > 1.5) wrong.push(`${angle}° at ${x}, ${y}`);
        }
      }
    }

    expect(wrong).toEqual([]);
  });
});
