import { Anton, Geist, Geist_Mono } from "next/font/google";

export const anton = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-anton",
});

export const geist = Geist({
  subsets: ["latin", "latin-ext"],
  variable: "--font-geist",
});

export const geistMono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-geist-mono",
});
