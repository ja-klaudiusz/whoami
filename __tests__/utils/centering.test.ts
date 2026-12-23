import { describe, expect, it } from "vitest";

import { roomBelowToCenter } from "@/utils/centering";

describe("roomBelowToCenter", () => {
  it("is half of what the sheet leaves free, less its margin", () => {
    expect(roomBelowToCenter({ space: 1000, height: 600, margin: 50 })).toBe(150);
  });

  it("is none when the margin is room enough", () => {
    expect(roomBelowToCenter({ space: 1000, height: 600, margin: 200 })).toBe(0);
  });

  it("is none for a sheet taller than the space", () => {
    expect(roomBelowToCenter({ space: 800, height: 900, margin: 0 })).toBe(0);
  });
});
