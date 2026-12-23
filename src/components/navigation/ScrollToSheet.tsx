"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { chapters, getChapterAt } from "@/config/sheets";
import { roomBelowToCenter } from "@/utils/centering";

/**
 * Where a visit to the address ends: the sheet of its chapter, or the name on the cover for the
 * home page.
 */
function findTarget(pathname: string) {
  const chapter = getChapterAt(pathname);

  return document.getElementById(chapter ? `sheet-${chapter}` : "name");
}

/** The space under the sticky header, which the scroll margin of a sheet leaves out. */
function spaceUnderHeader(sheet: HTMLElement) {
  return window.innerHeight - parseFloat(getComputedStyle(sheet).scrollMarginTop);
}

const lastSheetId = `sheet-${chapters.at(-1)}`;

/**
 * Leaves enough room under the last sheet for it to stand in the middle of the space under the
 * header, since the page cannot scroll past its end. The list of sheets reads the room as its
 * bottom padding.
 */
function makeRoomBelow(sheet: HTMLElement) {
  const room = roomBelowToCenter({
    space: spaceUnderHeader(sheet),
    height: sheet.offsetHeight,
    margin: parseFloat(getComputedStyle(sheet).marginBottom),
  });

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- a sheet sits in the portfolio
  sheet.parentElement!.style.setProperty("--room-below", `${room}px`);
}

/**
 * Shows the sheet of the address in the middle of the space under the header, or from its top when
 * it is taller than that space; the home page from its top.
 */
function show(pathname: string, target: HTMLElement) {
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
function followedPath(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest("a[href]") : null;

  if (!(link instanceof HTMLAnchorElement) || link.target || link.origin !== location.origin) return;

  return link.pathname;
}

/**
 * Shows the sheet of the address whenever the address changes: after a link, Back and Forward, or
 * a page opened at a sheet. The links pass `scroll={false}`, so this is the only scroll. A link
 * also hands the focus to where it leads, so the keyboard carries on from there; Back, Forward and
 * a page opened at a sheet leave the focus where it is.
 */
export function ScrollToSheet() {
  const pathname = usePathname();
  // The address last shown. Remembered rather than counted, because Strict Mode runs every effect
  // twice in development.
  const shown = useRef<string>(null);
  // The address of the link just followed, which takes the focus once the router gets there.
  const followed = useRef<string>(null);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      const path = followedPath(event);

      if (!path) return;
      if (path !== location.pathname) return void (followed.current = path);
      // A link to the address already open changes nothing for the router, so it is shown here.
      const target = findTarget(path);

      if (!target) return;
      show(path, target);
      target.focus({ preventScroll: true });
    };

    document.addEventListener("click", click);

    return () => document.removeEventListener("click", click);
  }, []);

  useEffect(() => {
    const last = document.getElementById(lastSheetId);

    if (!last) return;
    const fit = () => makeRoomBelow(last);

    fit();
    const observer = new ResizeObserver(fit);

    observer.observe(last);
    window.addEventListener("resize", fit);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- a sheet sits in the portfolio
      last.parentElement!.style.removeProperty("--room-below");
    };
  }, []);

  useEffect(() => {
    if (shown.current === pathname) return;
    const isFirst = shown.current === null;

    shown.current = pathname;
    const isFollowed = followed.current === location.pathname;

    followed.current = null;
    // The home page opens at the top, where the browser has it already.
    if (isFirst && !getChapterAt(pathname)) return;
    const target = findTarget(pathname);

    if (!target) return;

    show(pathname, target);
    if (isFollowed) target.focus({ preventScroll: true });
    if (!isFirst) return;
    // The fonts can still change the height of the sheets above, so a page opened at a sheet finds
    // it once more, unless the visitor has scrolled away since.
    const placed = target.getBoundingClientRect().top;

    void document.fonts.ready.then(() => {
      const isNear = Math.abs(target.getBoundingClientRect().top - placed) < 160;

      if (shown.current === pathname && target.isConnected && isNear) show(pathname, target);
    });
  }, [pathname]);

  return null;
}
