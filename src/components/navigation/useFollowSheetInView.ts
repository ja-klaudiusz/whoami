import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { followStop } from "@/components/navigation/history";
import { findTarget, listenForStop, measurePlace, measureSheetInView } from "@/components/navigation/scrolling";

/**
 * Takes the address, and with it the title and the metadata of the page, to the sheet in view
 * once the visitor stops scrolling, also after a scroll they cut short.
 */
export function useFollowSheetInView(paths: readonly string[]) {
  const router = useRouter();

  useEffect(() => {
    return listenForStop(() => {
      const index = measureSheetInView();

      if (index === undefined) return;
      const path = paths[index];
      const target = findTarget(path);

      if (target) followStop(router, path, measurePlace(target));
    });
  }, [paths, router]);
}
