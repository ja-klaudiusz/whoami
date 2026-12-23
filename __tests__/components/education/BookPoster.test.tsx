import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { pullEvent } from "@/assembly";
import { BookPoster } from "@/components/education/BookPoster";
import { pose, pulls, tracks } from "@/components/education/bookModel";

const pullSteps = Object.fromEntries(pulls.map((name) => [name, { "data-step": name }])) as Record<
  (typeof pulls)[number],
  { "data-step": string }
>;

function renderPoster() {
  const view = render(<BookPoster initial="A" pullSteps={pullSteps} />);
  const part = (name: string) => view.container.querySelector(`[data-part="${name}"]`)!;
  const pullTo = (name: keyof typeof tracks, share: number) =>
    view.container.querySelector(`[data-step="${name}"]`)!.dispatchEvent(new CustomEvent(pullEvent, { detail: share }));

  return { ...view, part, pullTo };
}

describe("BookPoster", () => {
  it("shows the cap, as a picture assistive technology skips, until a cursor pulls its parts", () => {
    const { container, part } = renderPoster();

    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(part("book")).toHaveAttribute("transform", "translate(0 0) rotate(5 270 220)");
    expect([part("cap").getAttribute("opacity"), part("pages").getAttribute("opacity")]).toEqual(["1", "0"]);
    expect(part("cord")).toHaveAttribute("opacity", "1");
  });

  it("marks an unseen path for every pull, and opens the book on a page with its initial", () => {
    const { container } = renderPoster();
    const paths = [...container.querySelectorAll<SVGPathElement>("[data-step]")];

    expect(paths.map(({ dataset }) => dataset.step)).toEqual(Object.keys(tracks));
    expect(paths.map((path) => path.getAttribute("d"))).toEqual(Object.values(tracks).map(({ d }) => d));
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("opens the book as the cursors pull its halves apart, and shows its pages once it is open", () => {
    const { part, pullTo } = renderPoster();

    for (const name of ["open-left", "open-right", "page", "fold-left", "fold-right", "cord", "tassel"] as const) {
      pullTo(name, 0);
    }

    expect(part("book")).toHaveAttribute("transform", "translate(0 0) rotate(-7 270 220)");
    expect(part("cover--1")).toHaveAttribute("transform", expect.stringMatching(/scale\(0\.08 1\)/));
    expect([part("cap").getAttribute("opacity"), part("cord").getAttribute("opacity")]).toEqual(["0", "0"]);

    pullTo("open-left", 1);
    pullTo("open-right", 1);
    expect(part("pages")).toHaveAttribute("opacity", "1");
  });

  it("turns the page with the cursor, the pages under it a moment before", () => {
    const { part, pullTo } = renderPoster();

    pullTo("page", 0.5);
    const leaves = [...part("pages").querySelectorAll("[data-leaf]")];

    expect(leaves.map((leaf) => leaf.getAttribute("opacity"))).toEqual(["1", "1", "1"]);

    pullTo("page", 1);
    expect(leaves.map((leaf) => leaf.getAttribute("opacity"))).toEqual(["0", "0", "0"]);
  });

  it("folds the book into a cap with its halves, then hangs the cord and drops the tassel", () => {
    const { container, part, pullTo } = renderPoster();

    pullTo("fold-left", 0.5);
    pullTo("fold-right", 0.5);
    const { angle, lift } = pose((tracks["fold-left"].moved(0.5) + tracks["fold-right"].moved(0.5)) / 2);

    expect(part("book")).toHaveAttribute("transform", `translate(0 ${lift}) rotate(${angle} 270 220)`);

    pullTo("cord", 0.5);
    pullTo("tassel", 0.5);
    expect(container.querySelector('[data-part="cord"] line')?.getAttribute("x2")).not.toBe("426");
    expect(part("tassel")).toHaveAttribute("transform", expect.stringMatching(/^scale\(1 0\.\d+\)$/));
  });

  it("stops following the cursors once it is gone", () => {
    const { container, part, unmount } = renderPoster();
    const book = part("book");
    const path = container.querySelector('[data-step="fold-left"]')!;

    unmount();

    path.dispatchEvent(new CustomEvent(pullEvent, { detail: 0 }));
    expect(book).toHaveAttribute("transform", "translate(0 0) rotate(5 270 220)");
  });
});
