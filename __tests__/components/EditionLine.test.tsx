import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EditionLine } from "@/components/EditionLine";
import { chapters } from "@/config/sheets";
import { expectAccessible } from "@tests/helpers/axe";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

const chapterEntries = chapters.map((chapter) => ({ href: `/${chapter}/`, line: `Sheet of ${chapter}` }));

// A new element each time, since React skips rendering the same element again.
function createEditionLine() {
  return <EditionLine edition="Edition" chapterEntries={chapterEntries} />;
}

afterEach(() => {
  navigation.pathname = "/";
});

describe("EditionLine", () => {
  it.each(["/", "/pl/", "/cv/"])("names the edition at %s, which has no sheet", (pathname) => {
    navigation.pathname = pathname;
    render(createEditionLine());

    expect(screen.getByText("Edition")).toBeInTheDocument();
  });

  it.each([
    { pathname: "/tridid/", line: "Sheet of tridid" },
    { pathname: "/education", line: "Sheet of education" },
  ])("names the sheet open at $pathname", ({ pathname, line }) => {
    navigation.pathname = pathname;
    render(createEditionLine());

    expect(screen.getByText(line)).toBeInTheDocument();
  });

  it("follows the address as it changes", () => {
    const { rerender } = render(createEditionLine());

    navigation.pathname = "/workshops/";
    rerender(createEditionLine());

    expect(screen.getByText("Sheet of workshops")).toBeInTheDocument();
    expect(screen.queryByText("Edition")).not.toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(createEditionLine());

    await expectAccessible(container);
  });
});
