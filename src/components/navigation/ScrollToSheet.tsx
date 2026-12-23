"use client";

import { useFollowedLink } from "@/components/navigation/useFollowedLink";
import { useRoomBelowLastSheet } from "@/components/navigation/useRoomBelowLastSheet";
import { useShowSheetOfAddress } from "@/components/navigation/useShowSheetOfAddress";

/**
 * Shows the sheet of the address whenever the address changes: after a link, Back and Forward, or
 * a page opened at a sheet. The links pass `scroll={false}`, so this is the only scroll. A link
 * also hands the focus to where it leads, so the keyboard carries on from there; Back, Forward and
 * a page opened at a sheet leave the focus where it is.
 */
export function ScrollToSheet() {
  const followedRef = useFollowedLink();

  useRoomBelowLastSheet();
  useShowSheetOfAddress(followedRef);

  return null;
}
