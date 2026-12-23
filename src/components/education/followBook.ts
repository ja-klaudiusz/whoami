import { pullEvent } from "@/assembly";
import { leaf, pose, pulls, smooth, tracks, wing, type Pull } from "@/components/education/bookModel";

const sides = [-1, 1] as const;

/** Sets an attribute of the picture, only when it changes. */
function setAttributeIfChanged(element: Element, name: string, value: number | string) {
  if (element.getAttribute(name) !== String(value)) element.setAttribute(name, String(value));
}

/**
 * Moves the parts of the book as the cursors pull them: each pull says how far along its path the
 * cursor is. Until a cursor pulls them, they rest where the book ends, folded into a cap.
 */
export function followBook(picture: SVGSVGElement) {
  const part = (name: string) => {
    const element = picture.querySelector<SVGElement>(`[data-part="${name}"]`);

    if (!element) throw new Error(`The book has no part ${name}`);

    return element;
  };

  const moved = Object.fromEntries(pulls.map((name) => [name, 1])) as Record<Pull, number>;
  const [book, cap, pages, cord, tassel] = ["book", "cap", "pages", "cord", "tassel"].map(part);
  const cordLines = [...cord.querySelectorAll("line")];
  const leaves = [...pages.querySelectorAll("[data-leaf]")];
  const halves = sides.map((side) => {
    const cover = part(`cover-${side}`);
    const face = part(`face-${side}`);

    return {
      side,
      cover,
      face,
      outlines: [...cover.querySelectorAll("path"), ...face.querySelectorAll("path")],
      opened: side < 0 ? ("open-left" as const) : ("open-right" as const),
      folded: side < 0 ? ("fold-left" as const) : ("fold-right" as const),
      edge: part(`edge-${side}`),
      top: part(`top-${side}`),
    };
  });

  function paint() {
    const folded = (moved["fold-left"] + moved["fold-right"]) / 2;
    const { angle, lift } = pose(folded);

    setAttributeIfChanged(book, "transform", `translate(0 ${lift}) rotate(${angle} 270 220)`);
    setAttributeIfChanged(cap, "opacity", smooth((folded - 0.35) / 0.28));
    setAttributeIfChanged(cap, "transform", `translate(0 ${-117 * (1 - smooth((folded - 0.42) / 0.58))})`);

    for (const half of halves) {
      const fold = moved[half.folded];
      const width = `translate(270 0) scale(${0.08 + 0.92 * moved[half.opened]} 1) translate(-270 0)`;

      setAttributeIfChanged(
        half.cover,
        "transform",
        `${width} translate(${half.side * (1 - fold) * 9} ${20 - 9 * fold})`,
      );
      setAttributeIfChanged(half.face, "transform", width);
      setAttributeIfChanged(half.edge, "transform", `translate(0 ${10 * (1 - fold)})`);
      setAttributeIfChanged(half.edge, "opacity", 1 - smooth((fold - 0.45) / 0.24));
      setAttributeIfChanged(half.top, "opacity", smooth((fold - 0.53) / 0.41));
      const outline = wing(half.side, fold);

      for (const path of half.outlines) setAttributeIfChanged(path, "d", outline);
    }

    const opened = Math.min(moved["open-left"], moved["open-right"]);

    setAttributeIfChanged(pages, "opacity", smooth((opened - 0.9) / 0.1) * (1 - smooth(folded / 0.24)));
    leaves.forEach((page, index) => {
      // The pages under the one the cursor turns go a moment before it.
      const turned = index === 2 ? moved.page : Math.max(0, Math.min(1, (moved.page - index * 0.17) * 1.6));

      setAttributeIfChanged(page, "opacity", turned > 0 && turned < 1 ? 1 : 0);
      setAttributeIfChanged(page, "d", leaf(turned));
    });
    setAttributeIfChanged(cord, "opacity", smooth(moved.cord * 12));

    for (const line of cordLines) {
      setAttributeIfChanged(line, "x2", 270 + 156 * moved.cord);
      setAttributeIfChanged(line, "y2", 160 + 65 * moved.cord);
    }

    setAttributeIfChanged(tassel, "opacity", smooth(moved.tassel * 8));
    setAttributeIfChanged(tassel, "transform", `scale(1 ${Math.max(0.001, moved.tassel)})`);
  }

  const listeners = pulls.map((name) => {
    const path = part(`pull-${name}`);

    const listener = (event: Event) => {
      moved[name] = tracks[name].moved((event as CustomEvent<number>).detail);
      paint();
    };

    path.addEventListener(pullEvent, listener);

    return () => path.removeEventListener(pullEvent, listener);
  });

  paint();

  return () => listeners.forEach((remove) => remove());
}
