import { usePathname } from "next/navigation";
import { useEffect, useRef, type RefObject } from "react";

import { findTarget, show } from "@/components/navigation/scrolling";
import { getChapterAt } from "@/config/sheets";

/**
 * Shows the sheet of the address whenever the address changes, and hands it the focus when a link
 * led there.
 */
export function useShowSheetOfAddress(followedRef: RefObject<string | null>) {
  const pathname = usePathname();
  // The address last shown. Remembered rather than counted, because Strict Mode runs every effect
  // twice in development.
  const shown = useRef<string>(null);

  useEffect(() => {
    if (shown.current === pathname) return;
    const isFirst = shown.current === null;

    shown.current = pathname;
    const isFollowed = followedRef.current === location.pathname;

    followedRef.current = null;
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
  }, [pathname, followedRef]);
}
