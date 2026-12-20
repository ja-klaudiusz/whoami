import { describe, expect, it, vi } from "vitest";

import { anton, archivo, plexMono } from "@/styles/fonts";

vi.mock("next/font/google", () => {
  const font = (options: object) => options;

  return { Anton: font, Archivo: font, IBM_Plex_Mono: font };
});

describe("fonts", () => {
  it("loads the display font with Polish characters", () => {
    expect(anton).toEqual({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-anton" });
  });

  it("loads the text font as a variable font with Polish characters", () => {
    expect(archivo).toEqual({ subsets: ["latin", "latin-ext"], variable: "--font-archivo" });
  });

  it("loads the mono font in medium and semibold with Polish characters", () => {
    expect(plexMono).toEqual({ weight: ["500", "600"], subsets: ["latin", "latin-ext"], variable: "--font-plex-mono" });
  });
});
