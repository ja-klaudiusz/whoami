import { usePathname } from "next/navigation";

import { getChapterAt } from "@/config/sheets";

/**
 * The chapter whose sheet the address leads to, or nothing for a page without one. The sheets share
 * one layout, which does not re-render when the address changes, so the address is read here:
 * https://nextjs.org/docs/app/api-reference/file-conventions/layout#pathname
 */
export function useAddressChapter() {
  return getChapterAt(usePathname());
}
