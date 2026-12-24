import { chapters, getChapterAt } from "@/config/sheets";
import { reducedMotionQuery } from "@/hooks/usePrefersReducedMotion";
import { roomBelowToCenter } from "@/utils/centering";
import { findSheetInView } from "@/utils/sheetInView";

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

/** How far down the window the middle of the space under the header stands. */
function findMiddle(sheet: HTMLElement) {
  return window.innerHeight - spaceUnderHeader(sheet) / 2;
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
 * Smooth, or at once for a visitor who asks for reduced motion:
 * https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
 */
export function chooseScrollBehavior(): ScrollBehavior {
  return window.matchMedia(reducedMotionQuery).matches ? "instant" : "smooth";
}

/**
 * Shows the sheet of the address in the middle of the space under the header, or from its top when
 * it is taller than that space; the home page from its top.
 */
export function show(pathname: string, target: HTMLElement, behavior: ScrollBehavior) {
  if (!getChapterAt(pathname)) {
    window.scrollTo({ top: 0, behavior });

    return;
  }

  // Measured once more here, so that the room never lags behind the height of the sheet.
  if (target.id === lastSheetId) makeRoomBelow(target);
  // The scroll margin, the height of the header, counts as part of the sheet, so "center" leaves
  // the header out: https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-margin-top
  const block = target.offsetHeight > spaceUnderHeader(target) ? "start" : "center";

  target.scrollIntoView({ block, behavior });
}

/**
 * Where the visitor stopped: how far the middle of the space under the header is down the sheet,
 * as a share of its height, which holds when the window changes its size.
 */
export function measurePlace(target: HTMLElement) {
  const { top, height } = target.getBoundingClientRect();

  return (findMiddle(target) - top) / height;
}

/** Scrolls back to where the visitor stopped, as `measurePlace` tells it. */
export function scrollToPlace(target: HTMLElement, place: number, behavior: ScrollBehavior) {
  if (target.id === lastSheetId) makeRoomBelow(target);
  const { top, height } = target.getBoundingClientRect();

  window.scrollTo({ top: window.scrollY + top + place * height - findMiddle(target), behavior });
}

/**
 * How far short of the end of the page still counts as the bottom: scroll positions can be
 * fractional.
 */
const bottomTolerancePx = 2;

/** The sheet in view, the cover counting as the first, or nothing on a page without the sheets. */
export function measureSheetInView() {
  const sheets = chapters.map((chapter) => document.getElementById(`sheet-${chapter}`));

  if (!sheets.every((sheet) => sheet !== null)) return;
  const end = document.documentElement.scrollHeight - window.innerHeight;

  return findSheetInView({
    tops: sheets.map((sheet) => sheet.getBoundingClientRect().top),
    middle: findMiddle(sheets[0]),
    isAtBottom: window.scrollY >= end - bottomTolerancePx,
  });
}

/**
 * How long the page stands still before the sheet in view counts as the one the visitor stopped
 * at: longer than a busy browser pauses a smooth scroll on its way.
 */
const stopMs = 500;

/**
 * Calls the listener once the page has stood still for a moment after a scroll. Back and Forward
 * drop the stop still to come: the page moves to the place of their entry, which brings a stop of
 * its own, and a stop measured before it would take the address back to the sheet just left.
 */
export function listenForStop(listener: () => void) {
  let timer: number | undefined;

  const cancelTimer = () => clearTimeout(timer);

  const restartTimer = () => {
    cancelTimer();
    timer = window.setTimeout(listener, stopMs);
  };

  document.addEventListener("scroll", restartTimer, { passive: true });
  window.addEventListener("popstate", cancelTimer);

  return () => {
    document.removeEventListener("scroll", restartTimer);
    window.removeEventListener("popstate", cancelTimer);
    cancelTimer();
  };
}
