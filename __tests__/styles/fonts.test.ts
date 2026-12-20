import { describe, expect, it, vi } from "vitest";

import { anton, geist, geistMono } from "@/styles/fonts";

vi.mock("next/font/google", () => {
  const font = (options: object) => options;

  return { Anton: font, Geist: font, Geist_Mono: font };
});

describe("fonts", () => {
  it("loads the display font with Polish characters", () => {
    expect(anton).toEqual({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-anton" });
  });

  it("loads the text font as a variable font with Polish characters", () => {
    expect(geist).toEqual({ subsets: ["latin", "latin-ext"], variable: "--font-geist" });
  });

  it("loads the mono font as a variable font with Polish characters", () => {
    expect(geistMono).toEqual({ subsets: ["latin", "latin-ext"], variable: "--font-geist-mono" });
  });
});
