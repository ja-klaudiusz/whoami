import { describe, expect, it } from "vitest";

import { findSheetInView } from "@/utils/sheetInView";

describe("findSheetInView", () => {
  it("is the cover while no sheet has reached the middle", () => {
    expect(findSheetInView({ tops: [500, 1500, 2500], middle: 400, isAtBottom: false })).toBe(0);
  });

  it("is the last sheet whose top has passed the middle", () => {
    expect(findSheetInView({ tops: [-1500, -200, 600], middle: 400, isAtBottom: false })).toBe(2);
  });

  it("counts a sheet whose top stands right in the middle", () => {
    expect(findSheetInView({ tops: [400, 1400], middle: 400, isAtBottom: false })).toBe(1);
  });

  it("is the last sheet at the bottom of the page", () => {
    expect(findSheetInView({ tops: [-1500, -200, 600], middle: 400, isAtBottom: true })).toBe(3);
  });
});
