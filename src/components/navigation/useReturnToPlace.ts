import { useEffect } from "react";

import { forgetAddress, readPlace, returnToPlace } from "@/components/navigation/history";
import { chooseScrollBehavior } from "@/components/navigation/scrolling";
import { getChapterAt } from "@/config/sheets";

/**
 * Opens the page where the visitor stopped last, after a reload or a return from another page, or
 * at the sheet of its address. Back and Forward show the sheet of theirs, as a link does, smoothly
 * or at once for reduced motion. The focus stays where it is.
 */
export function useReturnToPlace() {
  useEffect(() => {
    const path = location.pathname;
    const place = readPlace(path);

    // The home page opens at the top, where the browser has it already.
    if (place === undefined && !getChapterAt(path)) return;
    const target = returnToPlace("instant", place);

    if (!target) return;
    // The fonts can still change the height of the sheets above, so the page finds the place once
    // more, unless the visitor has moved away since.
    const placed = target.getBoundingClientRect().top;

    void document.fonts.ready.then(() => {
      const isNear = Math.abs(target.getBoundingClientRect().top - placed) < 160;

      if (location.pathname === path && target.isConnected && isNear) returnToPlace("instant", place);
    });
  }, []);

  useEffect(() => {
    const returnOnTraversal = () => {
      forgetAddress();
      returnToPlace(chooseScrollBehavior());
    };

    // The page shows the sheet itself, below the sticky header, where the browser would restore the
    // scroll position: https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration
    const restoration = history.scrollRestoration;

    history.scrollRestoration = "manual";
    window.addEventListener("popstate", returnOnTraversal);

    return () => {
      window.removeEventListener("popstate", returnOnTraversal);
      history.scrollRestoration = restoration;
      // Another page, such as the CV, takes the address on its own, and the sheets start over.
      forgetAddress();
    };
  }, []);
}
