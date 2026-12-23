"use client";

import { useFollowSheetInView } from "@/components/navigation/useFollowSheetInView";
import { useReturnToPlace } from "@/components/navigation/useReturnToPlace";
import { useRoomBelowLastSheet } from "@/components/navigation/useRoomBelowLastSheet";
import { useTakeWaitingSteps } from "@/components/navigation/useTakeWaitingSteps";

type ScrollToSheetProps = Readonly<{
  /** The address of the cover and of every sheet, in their order on the page. */
  paths: readonly string[];
}>;

/**
 * Keeps the address and the page in step: the address follows the sheet where the visitor stops,
 * and Back, Forward and a reload show the sheet of theirs.
 */
export function ScrollToSheet({ paths }: ScrollToSheetProps) {
  useRoomBelowLastSheet();
  useReturnToPlace();
  useFollowSheetInView(paths);
  useTakeWaitingSteps();

  return null;
}
