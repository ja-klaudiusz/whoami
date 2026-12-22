import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { NowyStylSheet } from "@/components/nowy-styl/NowyStylSheet";

vi.mock("@/components/sheet/Sheet", () => ({
  Sheet: ({ locale, chapter, children }: { locale: string; chapter: string; children: ReactNode }) => (
    <section aria-label={`${chapter}-${locale}`}>{children}</section>
  ),
}));

describe("NowyStylSheet", () => {
  it.each(["en", "pl"] as const)("illustrates the chapter with the chairs in %s", (locale) => {
    render(<NowyStylSheet locale={locale} />);

    const sheet = screen.getByRole("region", { name: `nowy-styl-${locale}` });

    expect(sheet.querySelectorAll('[data-step^="variant-"] path')).toHaveLength(5);
  });
});
