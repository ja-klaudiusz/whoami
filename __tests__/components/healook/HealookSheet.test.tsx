import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { HealookSheet } from "@/components/healook/HealookSheet";

vi.mock("@/components/sheet/Sheet", () => ({
  Sheet: ({
    locale,
    chapter,
    illustrationSize,
    buttons,
    children,
  }: {
    locale: string;
    chapter: string;
    illustrationSize: string;
    buttons?: unknown[];
    children: ReactNode;
  }) => (
    <section
      aria-label={`${chapter}-${locale}`}
      data-illustration={illustrationSize}
      data-buttons={buttons?.length ?? 0}
    >
      {children}
    </section>
  ),
}));

describe("HealookSheet", () => {
  it.each(["en", "pl"] as const)(
    "illustrates the scan of a face beside a wider story, with no buttons, in %s",
    (locale) => {
      render(HealookSheet({ locale }));

      const sheet = screen.getByRole("region", { name: `healook-${locale}` });

      expect([sheet.getAttribute("data-illustration"), sheet.getAttribute("data-buttons")]).toEqual(["small", "0"]);
      expect(sheet.querySelector('[data-step="beam"]')).toBeTruthy();
    },
  );
});
