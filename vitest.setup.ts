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

// Vitest runs without globals, so Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup();
});
