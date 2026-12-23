import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { TrididSheet } from "@/components/tridid/TrididSheet";
import en from "@/messages/en.json";
import pl from "@/messages/pl.json";

vi.mock("@/components/sheet/Sheet", () => ({
  Sheet: ({
    locale,
    chapter,
    buttons,
    children,
  }: {
    locale: string;
    chapter: string;
    buttons: { href: string; text: string }[];
    children: ReactNode;
  }) => (
    <section aria-label={`${chapter}-${locale}`}>
      {buttons.map(({ href, text }) => (
        <a key={href} href={href}>
          {text}
        </a>
      ))}
      {children}
    </section>
  ),
}));

describe("TrididSheet", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ] as const)(
    "illustrates the chapter with the chair that turns, and leads to the project and its demo, in $locale",
    async ({ locale, messages }) => {
      render(await TrididSheet({ locale }));

      const sheet = screen.getByRole("region", { name: `tridid-${locale}` });

      const { url, demo, demoUrl } = messages.Chapters.tridid;

      expect(within(sheet).getByRole("link", { name: messages.Sheet.visit })).toHaveAttribute("href", url);
      expect(within(sheet).getByRole("link", { name: demo })).toHaveAttribute("href", demoUrl);
      expect(screen.getByRole("slider", { name: new RegExp(`^${messages.Chapters.tridid.turn}`) })).toBeInTheDocument();
    },
  );
});
