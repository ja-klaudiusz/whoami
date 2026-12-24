import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LanguageSwitch } from "@/components/LanguageSwitch";
import { chapters } from "@/config/sheets";
import { expectAccessible } from "@tests/helpers/axe";

const navigation = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({ usePathname: () => navigation.pathname }));

const chapterEntries = chapters.map((chapter) => ({ href: `/${chapter}/`, languageHref: `/pl/${chapter}/` }));

// A new element each time, since React skips rendering the same element again.
function createSwitch(href = "/pl/") {
  return <LanguageSwitch locale="pl" label="PL, Polski" href={href} chapterEntries={chapterEntries} />;
}

function renderSwitch(href?: string) {
  return render(createSwitch(href));
}

afterEach(() => {
  navigation.pathname = "/";
});

describe("LanguageSwitch", () => {
  it("names the other language by its code, in that language", () => {
    renderSwitch();
    const link = screen.getByRole("link", { name: "PL, Polski" });

    expect(link.textContent).toBe("PL");
    expect(link).toHaveAttribute("lang", "pl");
  });

  it("leads to the sheet open in the address", () => {
    navigation.pathname = "/tridid/";
    renderSwitch();

    expect(screen.getByRole("link")).toHaveAttribute("href", "/pl/tridid/");
  });

  it.each([
    { pathname: "/", href: "/pl/" },
    { pathname: "/cv/", href: "/pl/cv/" },
  ])("leads to its page from $pathname, which has no sheet", ({ pathname, href }) => {
    navigation.pathname = pathname;
    renderSwitch(href);

    expect(screen.getByRole("link")).toHaveAttribute("href", href);
  });

  it("follows the address as it changes", () => {
    const { rerender } = renderSwitch();

    navigation.pathname = "/education/";
    rerender(createSwitch());

    expect(screen.getByRole("link")).toHaveAttribute("href", "/pl/education/");
  });

  it("has no accessibility violations", async () => {
    const { container } = renderSwitch();

    await expectAccessible(container);
  });
});
