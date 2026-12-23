import { useEffect, useRef } from "react";

import { findTarget, followedPath, show } from "@/components/navigation/scrolling";

/**
 * Remembers the address of the link just followed, which takes the focus once the router gets
 * there. A link to the address already open changes nothing for the router, so its sheet is shown
 * and takes the focus here.
 */
export function useFollowedLink() {
  const followed = useRef<string>(null);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      const path = followedPath(event);

      if (!path) return;
      if (path !== location.pathname) return void (followed.current = path);
      const target = findTarget(path);

      if (!target) return;
      show(path, target);
      target.focus({ preventScroll: true });
    };

    document.addEventListener("click", click);

    return () => document.removeEventListener("click", click);
  }, []);

  return followed;
}
