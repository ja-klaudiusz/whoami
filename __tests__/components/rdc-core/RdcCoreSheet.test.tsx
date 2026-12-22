import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { RdcCoreSheet } from "@/components/rdc-core/RdcCoreSheet";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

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
    buttons: { href: string; text: string }[];
    children: ReactNode;
  }) => (
    <section aria-label={`${chapter}-${locale}`} data-illustration={illustrationSize}>
      {buttons.map(({ href, text }) => (
        <a key={href} href={href}>
          {text}
        </a>
      ))}
      {children}
    </section>
  ),
}));

describe("RdcCoreSheet", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ] as const)(
    "illustrates the rule beside a wider story, and leads to the source code and the demo, in $locale",
    async ({ locale, messages }) => {
      render(await RdcCoreSheet({ locale }));

      const sheet = screen.getByRole("region", { name: `rdc-core-${locale}` });
      const { url, demo, demoUrl } = messages.Chapters["rdc-core"];

      expect(sheet.getAttribute("data-illustration")).toBe("small");
      expect(within(sheet).getByRole("link", { name: messages.Sheet.source }).getAttribute("href")).toBe(url);
      expect(within(sheet).getByRole("link", { name: demo }).getAttribute("href")).toBe(demoUrl);
      expect(sheet.querySelector('[data-step="valid"]')).toBeTruthy();
    },
  );
});
