import { chapters, getChapterAt } from "@/config/sheets";
import { roomBelowToCenter } from "@/utils/centering";

/**
 * Where a visit to the address ends: the sheet of its chapter, or the name on the cover for the
 * home page.
 */
export function findTarget(pathname: string) {
  const chapter = getChapterAt(pathname);

  return document.getElementById(chapter ? `sheet-${chapter}` : "name");
}

/** The space under the sticky header, which the scroll margin of a sheet leaves out. */
function spaceUnderHeader(sheet: HTMLElement) {
  return window.innerHeight - parseFloat(getComputedStyle(sheet).scrollMarginTop);
}

export const lastSheetId = `sheet-${chapters.at(-1)}`;

/** The list of the sheets, whose bottom padding reads the room below the last one. */
function getSheetList(sheet: HTMLElement) {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- a sheet sits in the portfolio
  return sheet.parentElement!;
}

/**
 * Leaves enough room under the last sheet for it to stand in the middle of the space under the
 * header, since the page cannot scroll past its end.
 */
export function makeRoomBelow(sheet: HTMLElement) {
  const room = roomBelowToCenter({
    space: spaceUnderHeader(sheet),
    height: sheet.offsetHeight,
    margin: parseFloat(getComputedStyle(sheet).marginBottom),
  });

  getSheetList(sheet).style.setProperty("--room-below", `${room}px`);
}

/** Gives the list of the sheets back its own bottom padding. */
export function clearRoomBelow(sheet: HTMLElement) {
  getSheetList(sheet).style.removeProperty("--room-below");
}

/**
 * Shows the sheet of the address in the middle of the space under the header, or from its top when
 * it is taller than that space; the home page from its top.
 */
export function show(pathname: string, target: HTMLElement) {
  if (!getChapterAt(pathname)) {
    window.scrollTo({ top: 0, behavior: "instant" });

    return;
  }

  // Measured once more here, so that the room never lags behind the height of the sheet.
  if (target.id === lastSheetId) makeRoomBelow(target);
  // The scroll margin, the height of the header, counts as part of the sheet, so "center" leaves
  // the header out: https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top
  const block = target.offsetHeight > spaceUnderHeader(target) ? "start" : "center";

  target.scrollIntoView({ block, behavior: "instant" });
}

/**
 * The path a plain click on a link of the site leads to, or nothing for a click that opens another
 * tab or site.
 */
export function followedPath(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;

  if (!(link instanceof HTMLAnchorElement) || link.target || link.origin !== location.origin) return;

  return link.pathname;
}
