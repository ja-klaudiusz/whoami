import { usePathname } from "next/navigation";

import { withTrailingSlash } from "@/utils/path";

/**
 * The path of the address, spelled like the paths of the links. The sheets share one layout, which
 * does not re-render when the address changes, so the address is read here:
 * https://nextjs.org/docs/app/api-reference/file-conventions/layout#pathname
 */
export function useAddressPath() {
  return withTrailingSlash(usePathname());
}
