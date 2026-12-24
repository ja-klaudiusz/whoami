import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { ChaptersMenu } from "@/components/ChaptersMenu";
import { readingStorageKey } from "@/config/reading";
import { expectAccessible } from "@tests/helpers/axe";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

// The way a link leads to its sheet has tests of its own; here a click follows it.
vi.mock("@/components/navigation/SheetLink", () => ({
  SheetLink: ({ onFollow, ...props }: ComponentProps<"a"> & { onFollow?: () => void }) => (
    <a
      {...props}
      onClick={(event) => {
        event.preventDefault();
        onFollow?.();
      }}
    />
  ),
}));

const cover = { href: "/", number: "01", name: "Profile" };

const groups = [
  { label: "Experience", entries: [{ href: "/freelance/", number: "02", name: "Freelance" }] },
  { label: "My projects", entries: [{ href: "/tridid/", number: "05", name: "Tridid" }] },
];

// A new element each time, since React skips rendering the same element again.
function createMenu() {
  return (
    <ChaptersMenu
      label="Chapters"
      closeLabel="Close"
      cover={cover}
      groups={groups}
      reading={{ label: "Reading mode", on: "On", off: "Off" }}
    />
  );
}

// jsdom has no modal dialogs, so they open and close by their attribute here.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.open = true;
  };

  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
  };
});

afterEach(() => {
  navigation.pathname = "/";
  localStorage.clear();
  delete document.documentElement.dataset.reading;
});

function openChapters() {
  render(createMenu());
  fireEvent.click(screen.getByRole("button", { name: "Chapters" }));

  return screen.getByRole("dialog", { name: "Chapters" });
}

describe("ChaptersMenu", () => {
  it("keeps the chapters closed until the menu button opens them", () => {
    render(createMenu());

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Chapters" }));

    expect(screen.getByRole("dialog", { name: "Chapters" })).toBeVisible();
  });

  it("lists the cover and every sheet with its number, in their order", () => {
    const links = within(openChapters()).getAllByRole("link");

    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["01Profile", "/"],
      ["02Freelance", "/freelance/"],
      ["05Tridid", "/tridid/"],
    ]);
  });

  it("puts the sheets under the headings of their kinds, and the cover above them", () => {
    const chaptersDialog = openChapters();
    const headings = within(chaptersDialog).getAllByRole("heading", { level: 3 });

    expect(headings.map((heading) => heading.textContent)).toEqual(["Experience", "My projects"]);
    expect(
      within(within(chaptersDialog).getByRole("list", { name: "My projects" })).getByRole("link"),
    ).toHaveAccessibleName("05Tridid");
  });

  it.each([
    { pathname: "/", name: "01Profile" },
    { pathname: "/tridid", name: "05Tridid" },
  ])("marks the page at $pathname as the current one", ({ pathname, name }) => {
    navigation.pathname = pathname;
    const chaptersDialog = openChapters();

    expect(within(chaptersDialog).getByRole("link", { current: "page" })).toHaveAccessibleName(name);
  });

  it("marks no page as the current one on a page without a sheet", () => {
    navigation.pathname = "/cv/";

    expect(within(openChapters()).queryByRole("link", { current: "page" })).not.toBeInTheDocument();
  });

  it("closes as a link leads to its sheet", () => {
    const chaptersDialog = openChapters();

    fireEvent.click(within(chaptersDialog).getByRole("link", { name: "05Tridid" }));

    expect(chaptersDialog).not.toBeVisible();
  });

  it("closes with its close button", () => {
    const chaptersDialog = openChapters();

    fireEvent.click(within(chaptersDialog).getByRole("button", { name: "Close" }));

    expect(chaptersDialog).not.toBeVisible();
  });

  it("closes on a click outside its box", () => {
    const chaptersDialog = openChapters();

    fireEvent.pointerDown(chaptersDialog);
    fireEvent.click(chaptersDialog);

    expect(chaptersDialog).not.toBeVisible();
  });

  it("stays open on a click inside its box, and on a drag from inside that ends outside", () => {
    const chaptersDialog = openChapters();
    const heading = within(chaptersDialog).getByRole("heading", { name: "Chapters" });

    fireEvent.pointerDown(heading);
    fireEvent.click(heading);

    expect(chaptersDialog).toBeVisible();

    fireEvent.pointerDown(heading);
    fireEvent.click(chaptersDialog);

    expect(chaptersDialog).toBeVisible();
  });

  it("switches the reading mode above the list, and remembers the choice", () => {
    const chaptersDialog = openChapters();
    const reading = within(chaptersDialog).getByRole("button", { name: "Reading mode" });

    // The system asks for no reduced motion here, so the mode starts off.
    expect(reading).toHaveAttribute("aria-pressed", "false");
    expect(reading.compareDocumentPosition(within(chaptersDialog).getByRole("navigation"))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );

    fireEvent.click(reading);

    expect(reading).toHaveAttribute("aria-pressed", "true");
    expect(reading.textContent).toBe("Reading modeOn");
    expect(localStorage.getItem(readingStorageKey)).toBe("on");
    expect(chaptersDialog).toBeVisible();

    fireEvent.click(reading);

    expect(reading).toHaveAttribute("aria-pressed", "false");
    expect(localStorage.getItem(readingStorageKey)).toBe("off");
  });

  it("has no accessibility violations while open", async () => {
    openChapters();

    await expectAccessible(document.body);
  });
});
