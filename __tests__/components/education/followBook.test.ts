import { describe, expect, it } from "vitest";

import { followBook } from "@/components/education/followBook";

describe("followBook", () => {
  it("names a part the picture of the book lacks", () => {
    const picture = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    expect(() => followBook(picture)).toThrow("The book has no part book");
  });
});
