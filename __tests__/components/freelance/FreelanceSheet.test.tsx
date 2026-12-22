import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { FreelanceSheet } from "@/components/freelance/FreelanceSheet";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("@/components/sheet/Sheet", () => ({
  Sheet: ({ locale, chapter, children }: { locale: string; chapter: string; children: ReactNode }) => (
    <section aria-label={`${chapter}-${locale}`}>{children}</section>
  ),
}));

describe("FreelanceSheet", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ] as const)("illustrates the chapter with the store of its first year in $locale", async ({ locale, messages }) => {
    render(await FreelanceSheet({ locale }));

    const sheet = screen.getByRole("region", { name: `freelance-${locale}` });

    expect(sheet.textContent).toBe(messages.Chapters.freelance.year);
  });
});
