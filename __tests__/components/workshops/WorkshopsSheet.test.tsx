import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { WorkshopsSheet } from "@/components/workshops/WorkshopsSheet";

vi.mock("@/components/sheet/Sheet", () => ({
  Sheet: ({
    locale,
    chapter,
    titleSize,
    children,
  }: {
    locale: string;
    chapter: string;
    titleSize: string;
    children: ReactNode;
  }) => (
    <section aria-label={`${chapter}-${locale}`} data-title={titleSize}>
      {children}
    </section>
  ),
}));

describe("WorkshopsSheet", () => {
  it.each(["en", "pl"] as const)("sets its longer title smaller beside the tag, in %s", (locale) => {
    render(WorkshopsSheet({ locale }));

    const sheet = screen.getByRole("region", { name: `workshops-${locale}` });

    expect(sheet.getAttribute("data-title")).toBe("medium");
    expect(sheet.querySelector('[data-step="slash"]')).toBeTruthy();
  });
});
