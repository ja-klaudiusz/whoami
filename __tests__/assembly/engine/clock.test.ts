import { describe, expect, it } from "vitest";

import { advance, blend, progress, visibleUntil } from "@/assembly/engine/clock";

describe("progress", () => {
  it.each([
    [0, 0],
    [1, 0],
    [1.5, 0.5],
    [2, 1],
    [3, 1],
  ])("is %f of the way at %f", (time, expected) => {
    expect(progress(time, 1, 2)).toBe(expected);
  });
});

describe("blend", () => {
  it("moves between two values", () => {
    expect(blend(10, 20, 0.25)).toBe(12.5);
  });
});

describe("advance", () => {
  it("moves forward by the elapsed time", () => {
    expect(advance(1, 5, 0.5)).toBe(1.5);
  });

  it("stops at the limit and never goes back", () => {
    expect(advance(1, 1.2, 0.5)).toBe(1.2);
    expect(advance(2, 1, 0.5)).toBe(2);
  });
});

describe("visibleUntil", () => {
  const steps = [
    { start: 1, end: 2, top: 0, height: 100 },
    { start: 3, end: 4, top: 200, height: 100 },
  ];

  it("lets the cursor finish once every step is in view", () => {
    expect(visibleUntil(steps, 1000)).toBeCloseTo(4.51);
  });

  it("stops the cursor a little before a step below the fold", () => {
    expect(visibleUntil(steps, 150)).toBe(2.6);
  });

  it("does not start a cursor whose first step is hidden", () => {
    expect(visibleUntil(steps, 5)).toBe(0.6);
  });

  it("lets a cursor type all of a paragraph whose lines are in view, though its box is not", () => {
    const paragraph = { start: 0, end: 3, top: 0, height: 90, lines: [{ y: 0, height: 30 }] };

    expect(visibleUntil([paragraph], 70)).toBe(3.51);
  });

  it("stops typing at the last visible line", () => {
    const paragraph = {
      start: 0,
      end: 3,
      top: 0,
      height: 90,
      lines: [
        { y: 0, height: 30 },
        { y: 30, height: 30 },
        { y: 60, height: 30 },
        { y: 60, height: 30 },
      ],
    };

    expect(visibleUntil([paragraph], 70)).toBe(1);
  });
});
