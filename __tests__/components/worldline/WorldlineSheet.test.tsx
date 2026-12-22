import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { WorldlineSheet } from "@/components/worldline/WorldlineSheet";

vi.mock("@/components/sheet/Sheet", () => ({
  Sheet: ({ locale, chapter, children }: { locale: string; chapter: string; children: ReactNode }) => (
    <section aria-label={`${chapter}-${locale}`}>{children}</section>
  ),
}));

describe("WorldlineSheet", () => {
  it.each(["en", "pl"] as const)("illustrates the chapter with the payment in %s", (locale) => {
    render(<WorldlineSheet locale={locale} />);

    const sheet = screen.getByRole("region", { name: `worldline-${locale}` });

    expect(sheet.querySelector('[data-step="approved"]')).toBeTruthy();
  });
});
