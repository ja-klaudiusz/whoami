import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { EducationSheet } from "@/components/education/EducationSheet";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("@/components/sheet/Sheet", () => ({
  Sheet: ({
    locale,
    chapter,
    titleSize,
    details,
    children,
  }: {
    locale: string;
    chapter: string;
    titleSize: string;
    details: ReactNode;
    children: ReactNode;
  }) => (
    <section aria-label={`${chapter}-${locale}`} data-title={titleSize}>
      {children}
      {details}
    </section>
  ),
}));

describe("EducationSheet", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ] as const)(
    "shows the book and, in place of the tools, the degrees and the training, in $locale",
    async ({ locale, messages }) => {
      render(await EducationSheet({ locale }));
      const sheet = screen.getByRole("region", { name: `education-${locale}` });
      const { initial, details } = messages.Chapters.education;

      expect(sheet).toHaveAttribute("data-title", "large");
      expect(within(sheet).getByText(initial)).toBeInTheDocument();
      expect(within(sheet).getByText(details.label)).toBeInTheDocument();

      for (const { title } of [...details.degrees, ...details.courses]) {
        expect(
          within(sheet).getAllByRole("rowheader", { name: new RegExp(`^${title.replace(/[()]/g, "\\$&")}`) }),
        ).toHaveLength(2);
      }
    },
  );
});
