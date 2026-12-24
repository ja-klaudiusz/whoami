import { describe, expect, it } from "vitest";

import { withTrailingSlash } from "@/utils/path";

describe("withTrailingSlash", () => {
  it.each([
    { pathname: "/", expected: "/" },
    { pathname: "/pl", expected: "/pl/" },
    { pathname: "/tridid", expected: "/tridid/" },
    { pathname: "/pl/tridid/", expected: "/pl/tridid/" },
  ])("turns $pathname into $expected", ({ pathname, expected }) => {
    expect(withTrailingSlash(pathname)).toBe(expected);
  });
});
