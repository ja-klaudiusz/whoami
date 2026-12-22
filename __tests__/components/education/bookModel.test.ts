import { describe, expect, it } from "vitest";

import { leaf, pageCorner, pose, smooth, swingAt, tracks, wing } from "@/components/education/bookModel";

describe("bookModel", () => {
  it("eases a share in and out, and holds it outside 0 to 1", () => {
    expect([-1, 0, 0.5, 1, 2].map(smooth)).toEqual([0, 0, 0.5, 1, 1]);
  });

  it("lies tilted when open, and level when folded into a cap, hopping on the way", () => {
    expect(pose(0)).toEqual({ angle: -7, lift: 0 });
    expect(pose(0.5)).toEqual({ angle: 2, lift: -18 });
  });

  it("turns the page from the right over the spine to the left", () => {
    expect(pageCorner(0)).toEqual([460, 92]);
    expect(pageCorner(0.5).map(Math.round)).toEqual([270, 37]);
    expect(pageCorner(1).map(Math.round)).toEqual([80, 92]);
  });

  it("outlines each half of the book, mirrored, and narrower and shorter as a cap", () => {
    expect(wing(1, 0)).toBe("M270 119 Q359.24 74.5 464 92 L464 325 Q359.24 307.5 270 352Z");
    expect(wing(-1, 0)).toBe("M270 119 Q180.76 74.5 76 92 L76 325 Q180.76 307.5 270 352Z");
    expect(wing(1, 1)).toBe("M270 65 Q375.34 112.5 499 160 L499 160 Q375.34 207.5 270 255Z");
    expect(pose(1)).toEqual({ angle: 5, lift: 0 });
  });

  it("outlines a page flat at either end of its turn, and lifted halfway", () => {
    expect(leaf(0)).toBe("M270 119Q355.5 75 460 92v233Q355.5 306 270 352Z");
    expect(leaf(0.5)).toMatch(/^M270 119Q294 17 270 37v233Q294 250 270 352Z$/);
  });

  it("follows each pull from its start to its end, and further the further the cursor is", () => {
    for (const [name, { d, moved }] of Object.entries(tracks)) {
      const shares = [0, 0.25, 0.5, 0.75, 1].map(moved);

      expect(d, name).toMatch(/^M[\d.]+ [\d.]+(L[\d.]+ [\d.]+){60}$/);
      expect(shares[0], name).toBe(0);
      expect(shares[4], name).toBeCloseTo(1);
      expect(
        shares.toSorted((one, other) => one - other),
        name,
      ).toEqual(shares);
      expect(moved(2), name).toBe(1);
    }
  });

  it("swings the tassel from where it hangs, less and less until it settles", () => {
    const peaks = [0.14, 0.71].map((seconds) => Math.abs(swingAt(seconds) + 5));

    expect(swingAt(0)).toBe(-5);
    expect(peaks[0]).toBeGreaterThan(peaks[1] * 4);
    expect(Math.abs(swingAt(1.25) + 5)).toBeLessThan(1);
  });
});
