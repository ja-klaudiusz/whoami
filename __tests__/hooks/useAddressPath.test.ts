import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAddressPath } from "@/hooks/useAddressPath";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

afterEach(() => {
  navigation.pathname = "/";
});

describe("useAddressPath", () => {
  it.each([
    { pathname: "/", expected: "/" },
    { pathname: "/pl", expected: "/pl/" },
    { pathname: "/tridid/", expected: "/tridid/" },
  ])("spells $pathname like the paths of the links", ({ pathname, expected }) => {
    navigation.pathname = pathname;

    expect(renderHook(useAddressPath).result.current).toBe(expected);
  });

  it("follows the address as it changes", () => {
    const { result, rerender } = renderHook(useAddressPath);

    navigation.pathname = "/workshops";
    rerender();

    expect(result.current).toBe("/workshops/");
  });
});
