import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import EnglishChapterPage, {
  dynamicParams as englishDynamicParams,
  generateMetadata as englishChapterMetadata,
  generateStaticParams as englishChapterParams,
} from "@/app/(en)/(home)/[chapter]/page";
import EnglishHomeLayout from "@/app/(en)/(home)/layout";
import EnglishPage, { generateMetadata as englishMetadata } from "@/app/(en)/(home)/page";
import EnglishCvPage, { generateMetadata as englishCvMetadata } from "@/app/(en)/cv/page";
import EnglishLayout from "@/app/(en)/layout";
import PolishChapterPage, {
  dynamicParams as polishDynamicParams,
  generateMetadata as polishChapterMetadata,
  generateStaticParams as polishChapterParams,
} from "@/app/(pl)/pl/(home)/[chapter]/page";
import PolishHomeLayout from "@/app/(pl)/pl/(home)/layout";
import PolishPage, { generateMetadata as polishMetadata } from "@/app/(pl)/pl/(home)/page";
import PolishCvPage, { generateMetadata as polishCvMetadata } from "@/app/(pl)/pl/cv/page";
import PolishLayout from "@/app/(pl)/pl/layout";
import GlobalNotFound, { generateMetadata as notFoundMetadata } from "@/app/global-not-found";
import { chapters } from "@/config/sheets";

/** What the document and the home page wrap, in the language of the route. */
type LocalizedFrameProps = Readonly<{ locale: string; children: ReactNode }>;

// The document is async, which a static render cannot wait for, and has tests of its own.
vi.mock("@/components/RootDocument", () => ({
  RootDocument: ({ locale, children }: LocalizedFrameProps) => (
    <html lang={locale}>
      <body>{children}</body>
    </html>
  ),
}));
vi.mock("@/components/HomePage", () => ({
  HomePage: ({ locale, children }: LocalizedFrameProps) => (
    <main>
      {locale}
      {children}
    </main>
  ),
}));
vi.mock("@/components/ProfilePageJsonLd", () => ({
  ProfilePageJsonLd: ({ locale, href = "/" }: { locale: string; href?: string }) => (
    <script>{`${locale}${href}`}</script>
  ),
}));
vi.mock("@/components/cv/CvPage", () => ({ CvPage: ({ locale }: { locale: string }) => <main>cv-{locale}</main> }));
vi.mock("@/components/NotFoundPage", () => ({ NotFoundPage: () => <main>not-found</main> }));
vi.mock("@/i18n/metadata", () => ({
  getHomeMetadata: (locale: string) => Promise.resolve({ title: `title-${locale}` }),
  getChapterMetadata: (locale: string, chapter: string) => Promise.resolve({ title: `${chapter}-title-${locale}` }),
  getCvMetadata: (locale: string) => Promise.resolve({ title: `cv-title-${locale}` }),
  getNotFoundMetadata: () => Promise.resolve({ title: "not-found-title" }),
}));

const routes = [
  {
    locale: "en",
    Layout: EnglishLayout,
    HomeLayout: EnglishHomeLayout,
    Page: EnglishPage,
    generateMetadata: englishMetadata,
    ChapterPage: EnglishChapterPage,
    dynamicParams: englishDynamicParams,
    generateChapterMetadata: englishChapterMetadata,
    generateStaticParams: englishChapterParams,
  },
  {
    locale: "pl",
    Layout: PolishLayout,
    HomeLayout: PolishHomeLayout,
    Page: PolishPage,
    generateMetadata: polishMetadata,
    ChapterPage: PolishChapterPage,
    dynamicParams: polishDynamicParams,
    generateChapterMetadata: polishChapterMetadata,
    generateStaticParams: polishChapterParams,
  },
];

function propsOf(chapter: string) {
  return { params: Promise.resolve({ chapter }), searchParams: Promise.resolve({}) };
}

describe.each(routes)("the $locale route", (route) => {
  const { locale, Layout, HomeLayout, Page, ChapterPage } = route;

  it("renders the home page in its language", () => {
    const markup = renderToStaticMarkup(
      <Layout>
        <HomeLayout>
          <Page />
        </HomeLayout>
      </Layout>,
    );

    expect(markup).toContain(`<html lang="${locale}"`);
    expect(markup).toContain(`<main>${locale}<script>${locale}/</script></main>`);
  });

  it("builds the metadata in its language", async () => {
    expect(await route.generateMetadata()).toEqual({ title: `title-${locale}` });
  });

  it("has a page for every chapter and for nothing else", () => {
    expect(route.generateStaticParams()).toEqual(chapters.map((chapter) => ({ chapter })));
    expect(route.dynamicParams).toBe(false);
  });

  it("names the address of a chapter in its language", async () => {
    const markup = renderToStaticMarkup(<HomeLayout>{await ChapterPage(propsOf("tridid"))}</HomeLayout>);

    expect(markup).toBe(`<main>${locale}<script>${locale}/tridid</script></main>`);
    expect(await route.generateChapterMetadata(propsOf("tridid"))).toEqual({ title: `tridid-title-${locale}` });
  });

  it("knows no chapter without a sheet", async () => {
    await expect(route.generateChapterMetadata(propsOf("nowhere"))).rejects.toThrow(
      "There is no chapter named nowhere.",
    );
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

describe("the page of an unknown address", () => {
  it("renders the not found page in a document of its own", () => {
    const page = new DOMParser().parseFromString(renderToStaticMarkup(<GlobalNotFound />), "text/html");

    expect(page.documentElement.lang).toBe("en");
    expect(page.body.innerHTML).toBe("<main>not-found</main>");
  });

  it("builds its metadata", async () => {
    expect(await notFoundMetadata()).toEqual({ title: "not-found-title" });
  });
});
