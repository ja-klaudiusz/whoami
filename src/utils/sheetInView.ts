/**
 * The sheet in view, the cover counting as the first: the last sheet whose top has passed the
 * middle of the space under the header, or the last sheet at the bottom of the page. The tops are
 * those of the sheets under the cover, in their order.
 */
export function findSheetInView({
  tops,
  middle,
  isAtBottom,
}: Readonly<{ tops: readonly number[]; middle: number; isAtBottom: boolean }>) {
  if (isAtBottom) return tops.length;

  return tops.filter((top) => top <= middle).length;
}
