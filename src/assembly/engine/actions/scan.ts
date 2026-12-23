import type { Action } from "@/assembly/engine/actions/action";

/** How far the step passes above and below its place, as a share of the height of its picture. */
const reach = 111 / 340;
/**
 * The share of the task the full pass takes, from above to below; then the step settles back in
 * its place.
 */
const passEnds = 0.65;

/**
 * Where the step is at a moment of the task, as a share of the height of its picture, from its own
 * place.
 */
const offset = (amount: number) =>
  amount < passEnds ? -reach + (2 * reach * amount) / passEnds : (reach * (1 - amount)) / (1 - passEnds);

/**
 * The cursor holds the right end of the step, a line across its picture, and passes it over the
 * picture from above to below, then back to its place, as a scanner does. The move is in percent
 * of the picture, so it holds at any size.
 */
export const scanAction: Action = {
  builds: true,
  clear: ({ style }) => {
    style.translate = "";
  },
  prepare: ({ element, left, top, width, height }) => {
    const picture = element instanceof SVGElement ? element.ownerSVGElement : null;

    if (!picture) throw new Error(`The step ${element.dataset.step} is not in a picture to scan`);
    const pictureHeight = picture.getBoundingClientRect().height;

    element.style.transformBox = "view-box";

    return {
      at: (amount) => ({ x: left + width, y: top + height / 2 + offset(amount) * pictureHeight }),
      render: ({ amount }) => {
        element.style.opacity = amount === 0 ? "0" : "1";
        // Unseen before the task, the step already waits above its picture.
        element.style.translate = amount < 1 ? `0 ${offset(amount) * 100}%` : "";
      },
    };
  },
};
