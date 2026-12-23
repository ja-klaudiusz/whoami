import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAddressChapter } from "@/hooks/useAddressChapter";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

afterEach(() => {
  navigation.pathname = "/";
});

describe("useAddressChapter", () => {
  it.each(["/", "/pl/", "/cv/"])("finds no chapter at %s", (pathname) => {
    navigation.pathname = pathname;

    expect(renderHook(useAddressChapter).result.current).toBeUndefined();
  });

  it.each([
    { pathname: "/tridid/", chapter: "tridid" },
    { pathname: "/pl/education/", chapter: "education" },
  ])("finds $chapter at $pathname", ({ pathname, chapter }) => {
    navigation.pathname = pathname;

    expect(renderHook(useAddressChapter).result.current).toBe(chapter);
  });

  it("follows the address as it changes", () => {
    const { result, rerender } = renderHook(useAddressChapter);

    navigation.pathname = "/workshops/";
    rerender();

    expect(result.current).toBe("workshops");
  });
});
