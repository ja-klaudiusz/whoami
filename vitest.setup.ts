// Adds the DOM matchers of jest-dom, such as `toHaveAttribute`, to the `expect` of Vitest.
// https://github.com/testing-library/jest-dom#with-vitest
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createTranslator } from "next-intl";
import { afterEach, vi } from "vitest";

import type { Locale } from "@/i18n/routing";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

// Server components read translations through next-intl/server, which needs the Next.js request
// context.
vi.mock("next-intl/server", () => ({
  getTranslations: ({ locale, namespace }: { locale: Locale; namespace?: string }) =>
    Promise.resolve(createTranslator({ locale, messages: locale === "pl" ? pl : en, namespace: namespace as never })),
  getRequestConfig: (create: unknown) => create,
}));

// Client components read the router through next/navigation, which needs the app router of Next.js.
// One router for every render, as the app router keeps it.
const router = vi.hoisted(() => ({ push: () => undefined, replace: () => undefined }));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => router,
}));

// jsdom has no media queries, so none matches unless a test says otherwise:
// https://jestjs.io/docs/manual-mocks#mocking-methods-which-are-not-implemented-in-jsdom
window.matchMedia = (query) =>
  Object.assign(new EventTarget(), { matches: false, media: query, onchange: null }) as unknown as MediaQueryList;

// Vitest runs without globals, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup();
});
