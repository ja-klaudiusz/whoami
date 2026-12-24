import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { moveToSheet } from "@/components/navigation/history";
import { SheetLink } from "@/components/navigation/SheetLink";

const link = vi.hoisted((): { props: Record<string, unknown> } => ({ props: {} }));

// The router calls `onNavigate` for the clicks it would follow; the test calls it the same way.
vi.mock("next/link", () => ({
  default: ({ children, ...props }: ComponentProps<"a">) => {
    link.props = props;

    return <a href={props.href}>{children}</a>;
  },
}));
vi.mock("@/components/navigation/history", () => ({ moveToSheet: vi.fn() }));

const router = vi.hoisted(() => ({ push: () => undefined }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

/** Follows the link as the router would, and tells whether the link kept the router back. */
function follow() {
  const preventDefault = vi.fn();

  (link.props.onNavigate as (event: { preventDefault: () => void }) => void)({ preventDefault });

  return preventDefault.mock.calls.length > 0;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.clearAllMocks();
});

describe("SheetLink", () => {
  it("is a link to its sheet, with the props of a link", () => {
    render(
      <SheetLink href="/tridid/" className="flex" data-step="rail-link">
        Tridid
      </SheetLink>,
    );

    expect(screen.getByRole("link", { name: "Tridid" })).toHaveAttribute("href", "/tridid/");
    expect(link.props).toMatchObject({ className: "flex", "data-step": "rail-link" });
    expect(link.props).not.toHaveProperty("prefetch");
  });

  it("scrolls to its sheet itself on the page of the sheets, and has the router keep the page", () => {
    render(<SheetLink href="/tridid/">Tridid</SheetLink>);
    const sheet = document.createElement("section");

    sheet.id = "sheet-tridid";
    document.body.append(sheet);

    expect(follow()).toBe(true);
    expect(moveToSheet).toHaveBeenCalledExactlyOnceWith(router, "/tridid/", sheet);
  });

  it("tells it is followed before it scrolls to its sheet", () => {
    const onFollow = vi.fn();
    const sheet = document.createElement("section");

    sheet.id = "sheet-tridid";
    document.body.append(sheet);
    render(
      <SheetLink href="/tridid/" onFollow={onFollow}>
        Tridid
      </SheetLink>,
    );

    follow();

    expect(onFollow).toHaveBeenCalledOnce();
    expect(onFollow.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(moveToSheet).mock.invocationCallOrder[0]);
    expect(link.props).not.toHaveProperty("onFollow");
  });

  it("tells it is followed also when the router leads to another page", () => {
    const onFollow = vi.fn();

    render(
      <SheetLink href="/" onFollow={onFollow}>
        Home
      </SheetLink>,
    );

    follow();

    expect(onFollow).toHaveBeenCalledOnce();
  });

  it("leaves the way to a page without its sheet to the router", () => {
    render(<SheetLink href="/">Home</SheetLink>);

    expect(follow()).toBe(false);
    expect(moveToSheet).not.toHaveBeenCalled();
  });
});
