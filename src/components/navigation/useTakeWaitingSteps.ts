import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { takeWaitingStep } from "@/components/navigation/history";

/** Takes the steps asked for while the router was on its way, one at a time, as it arrives. */
export function useTakeWaitingSteps() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    takeWaitingStep(router);
  }, [pathname, router]);
}
