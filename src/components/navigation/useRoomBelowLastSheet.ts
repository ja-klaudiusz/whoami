import { useEffect } from "react";

import { clearRoomBelow, lastSheetId, makeRoomBelow } from "@/components/navigation/scrolling";

/** Keeps the room under the last sheet in step with its height and the height of the window. */
export function useRoomBelowLastSheet() {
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
      clearRoomBelow(last);
    };
  }, []);
}
