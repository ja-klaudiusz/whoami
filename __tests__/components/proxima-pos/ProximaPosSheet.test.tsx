import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { ProximaPosSheet } from "@/components/proxima-pos/ProximaPosSheet";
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

describe("ProximaPosSheet", () => {
  it.each([
    { locale: "en", messages: en },
    { locale: "pl", messages: pl },
  ] as const)("prints the ticket of an order, and leads to the product, in $locale", async ({ locale, messages }) => {
    render(await ProximaPosSheet({ locale }));

    const sheet = screen.getByRole("region", { name: `proxima-pos-${locale}` });
    const { url, site, ticket, order } = messages.Chapters["proxima-pos"];

    expect(within(sheet).getByRole("link", { name: site })).toHaveAttribute("href", url);
    expect(within(sheet).getByText(ticket)).toBeInTheDocument();
    expect(within(sheet).getByText(order)).toBeInTheDocument();
  });
});
