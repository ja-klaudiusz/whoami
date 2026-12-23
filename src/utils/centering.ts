/**
 * The room a sheet needs under itself to stand in the middle of a space, beyond its own bottom margin: half of what the
 * sheet leaves free, and none for a sheet taller than the space.
 */
export function roomBelowToCenter({
  space,
  height,
  margin,
}: Readonly<{ space: number; height: number; margin: number }>) {
  return Math.max(0, (space - height) / 2 - margin);
}
