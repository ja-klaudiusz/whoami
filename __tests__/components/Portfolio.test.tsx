import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Portfolio } from "@/components/Portfolio";
import { chapters } from "@/config/sheets";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("@/components/education/EducationSheet", () => ({
  EducationSheet: ({ locale }: { locale: string }) => <article>{`education-${locale}`}</article>,
}));
vi.mock("@/components/freelance/FreelanceSheet", () => ({
  FreelanceSheet: ({ locale }: { locale: string }) => <article>{`freelance-${locale}`}</article>,
}));
vi.mock("@/components/nowy-styl/NowyStylSheet", () => ({
  NowyStylSheet: ({ locale }: { locale: string }) => <article>{`nowy-styl-${locale}`}</article>,
}));
vi.mock("@/components/worldline/WorldlineSheet", () => ({
  WorldlineSheet: ({ locale }: { locale: string }) => <article>{`worldline-${locale}`}</article>,
}));
vi.mock("@/components/rdc-core/RdcCoreSheet", () => ({
  RdcCoreSheet: ({ locale }: { locale: string }) => <article>{`rdc-core-${locale}`}</article>,
}));
vi.mock("@/components/healook/HealookSheet", () => ({
  HealookSheet: ({ locale }: { locale: string }) => <article>{`healook-${locale}`}</article>,
}));
vi.mock("@/components/proxima-pos/ProximaPosSheet", () => ({
  ProximaPosSheet: ({ locale }: { locale: string }) => <article>{`proxima-pos-${locale}`}</article>,
}));
vi.mock("@/components/tridid/TrididSheet", () => ({
  TrididSheet: ({ locale }: { locale: string }) => <article>{`tridid-${locale}`}</article>,
}));
vi.mock("@/components/workshops/WorkshopsSheet", () => ({
  WorkshopsSheet: ({ locale }: { locale: string }) => <article>{`workshops-${locale}`}</article>,
}));

describe("Portfolio", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ] as const)(
    "names the set and shows a sheet for every chapter, in order, in $locale",
    async ({ locale, messages }) => {
      render(await Portfolio({ locale }));

      const portfolio = screen.getByRole("region", { name: messages.Sheet.portfolio });
      const sheets = within(portfolio).getAllByRole("article");

      expect(sheets.map((sheet) => sheet.textContent)).toEqual(chapters.map((chapter) => `${chapter}-${locale}`));
    },
  );
});
