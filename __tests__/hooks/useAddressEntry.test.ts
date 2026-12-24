import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useAddressEntry } from "@/hooks/useAddressEntry";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

const entries = [
  { href: "/tridid/", name: "Tridid" },
  { href: "/pl/education/", name: "Edukacja" },
];

const renderEntry = () => renderHook(() => useAddressEntry(entries));

afterEach(() => {
  navigation.pathname = "/";
});

describe("useAddressEntry", () => {
  it.each(["/", "/cv/", "/pl/tridid/"])("finds no entry at %s", (pathname) => {
    navigation.pathname = pathname;

    expect(renderEntry().result.current).toBeUndefined();
  });

  it.each([
    { pathname: "/tridid/", name: "Tridid" },
    { pathname: "/pl/education", name: "Edukacja" },
  ])("finds the entry of the page at $pathname", ({ pathname, name }) => {
    navigation.pathname = pathname;

    expect(renderEntry().result.current?.name).toBe(name);
  });
});
