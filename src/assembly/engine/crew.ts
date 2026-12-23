import type { Point } from "@/assembly/engine/actions/action";
import type { CursorRole } from "@/assembly/scenario";

/** A sheet that the crew of cursors works on, or that waits for it. */
export type CrewMember = Readonly<{
  /** Shows the sheet finished at once, when the cursors are taken to the next sheet. */
  finish: () => void;
  /** Tries again to start, when the cursors have left the sheet they worked on. */
  wake: () => void;
  /**
   * How much of the sheet a window from `scrollY` down to `viewportBottom` shows, under the
   * header, in pixels.
   */
  shownPx: (scrollY: number, viewportBottom: number) => number;
}>;

/**
 * One crew of cursors goes from sheet to sheet down the page. It knows where each cursor was last
 * seen, in page coordinates, so that the next sheet can take the cursors over from there, and the
 * sheet they work on now.
 */
export function createCrew() {
  const lastSeen = new Map<CursorRole, Point>();
  const waiting = new Set<CrewMember>();
  let current: CrewMember | undefined;

  /**
   * Whether a sheet may start: the cursors are free, or the window shows more of this sheet than
   * of the one they work on, as when the visitor scrolls on, or after a reload further down the
   * page. A sheet that only peeks into the window does not take them.
   */
  function mayStart(member: CrewMember, scrollY: number, viewportBottom: number) {
    const isFree =
      current === undefined ||
      current === member ||
      member.shownPx(scrollY, viewportBottom) > current.shownPx(scrollY, viewportBottom);

    if (isFree) waiting.delete(member);
    else waiting.add(member);

    return isFree;
  }

  /**
   * Takes the cursors from the sheet they work on, which shows finished, and returns where they
   * were last seen.
   */
  function start(member: CrewMember) {
    const previous = current;

    current = member;
    if (previous && previous !== member) previous.finish();

    return new Map(lastSeen);
  }

  /** Lets the cursors go from a sheet that is finished, to a sheet that waits for them. */
  function leave(member: CrewMember) {
    waiting.delete(member);
    if (current !== member) return;
    current = undefined;
    for (const next of [...waiting]) next.wake();
  }

  /**
   * Stops waking a sheet that is taken off the page. A sheet the cursors work on keeps them, to go
   * on when it is back. The crew lives as long as the page: the other language is another page,
   * with a crew of its own.
   */
  function forget(member: CrewMember) {
    waiting.delete(member);
  }

  return {
    mayStart,
    forget,
    start,
    leave,
    see: (role: CursorRole, point: Point) => lastSeen.set(role, { x: point.x, y: point.y }),
  };
}

export type Crew = ReturnType<typeof createCrew>;

/** The crew of the page. */
export const crew = createCrew();
