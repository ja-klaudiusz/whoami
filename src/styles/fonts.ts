import { Anton, Archivo, IBM_Plex_Mono } from "next/font/google";

export const anton = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-anton",
});

export const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  variable: "--font-archivo",
});

export const plexMono = IBM_Plex_Mono({
  weight: ["500", "600"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-plex-mono",
});
