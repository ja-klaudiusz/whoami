import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import EnglishCvPage, { generateMetadata as englishCvMetadata } from "@/app/(en)/cv/page";
import EnglishLayout from "@/app/(en)/layout";
import EnglishPage, { generateMetadata as englishMetadata } from "@/app/(en)/page";
import PolishCvPage, { generateMetadata as polishCvMetadata } from "@/app/(pl)/pl/cv/page";
import PolishLayout from "@/app/(pl)/pl/layout";
import PolishPage, { generateMetadata as polishMetadata } from "@/app/(pl)/pl/page";

vi.mock("@/components/HomePage", () => ({ HomePage: ({ locale }: { locale: string }) => <main>{locale}</main> }));
vi.mock("@/components/cv/CvPage", () => ({ CvPage: ({ locale }: { locale: string }) => <main>cv-{locale}</main> }));
vi.mock("@/i18n/metadata", () => ({
  getHomeMetadata: async (locale: string) => ({ title: `title-${locale}` }),
  getCvMetadata: async (locale: string) => ({ title: `cv-title-${locale}` }),
}));
vi.mock("@/styles/fonts", () => ({ anton: { variable: "" }, geist: { variable: "" }, geistMono: { variable: "" } }));

const routes = [
  { locale: "en", Layout: EnglishLayout, Page: EnglishPage, generateMetadata: englishMetadata },
  { locale: "pl", Layout: PolishLayout, Page: PolishPage, generateMetadata: polishMetadata },
];

describe.each(routes)("the $locale route", ({ locale, Layout, Page, generateMetadata }) => {
  it("renders the home page in its language", () => {
    const markup = renderToStaticMarkup(
      <Layout>
        <Page />
      </Layout>,
    );

    expect(markup).toContain(`<html lang="${locale}"`);
    expect(markup).toContain(`<main>${locale}</main>`);
  });

  it("builds the metadata in its language", async () => {
    expect(await generateMetadata()).toEqual({ title: `title-${locale}` });
  });
});

const cvRoutes = [
  { locale: "en", Page: EnglishCvPage, generateMetadata: englishCvMetadata },
  { locale: "pl", Page: PolishCvPage, generateMetadata: polishCvMetadata },
];

describe.each(cvRoutes)("the $locale CV route", ({ locale, Page, generateMetadata }) => {
  it("renders the CV in its language", () => {
    expect(renderToStaticMarkup(<Page />)).toBe(`<main>cv-${locale}</main>`);
  });

  it("builds the metadata in its language", async () => {
    expect(await generateMetadata()).toEqual({ title: `cv-title-${locale}` });
  });
});
