import type { Point } from "@/assembly/engine/actions/action";
import type { CursorRole } from "@/assembly/scenario";

/** A sheet that the crew of cursors works on, or that waits for it. */
export type CrewMember = Readonly<{
  /** Shows the sheet finished at once, when the cursors are taken to the next sheet. */
  finish: () => void;
  /** Tries again to start, when the cursors have left the sheet they worked on. */
  wake: () => void;
}>;

/**
 * One crew of cursors goes from sheet to sheet down the page. It knows where each cursor was last seen, in page
 * coordinates, so that the next sheet can take the cursors over from there, and the sheet they work on now.
 */
export function createCrew() {
  const lastSeen = new Map<CursorRole, Point>();
  const waiting = new Set<CrewMember>();
  let current: { member: CrewMember; scrollY: number; shownPx: number } | undefined;

  /**
   * Whether a sheet may start: the cursors are free, the visitor has scrolled since they began the last sheet, or the
   * window shows more of this sheet than it showed of that one when the cursors began it, as after a reload further
   * down the page.
   */
  function mayStart(member: CrewMember, scrollY: number, shownPx: number) {
    const isFree =
      current === undefined || current.member === member || current.scrollY !== scrollY || shownPx > current.shownPx;
    if (isFree) waiting.delete(member);
    else waiting.add(member);
    return isFree;
  }

  /** Takes the cursors from the sheet they work on, which shows finished, and returns where they were last seen. */
  function start(member: CrewMember, scrollY: number, shownPx: number) {
    const previous = current;
    current = { member, scrollY, shownPx };
    if (previous && previous.member !== member) previous.member.finish();
    return new Map(lastSeen);
  }

  /** Lets the cursors go from a sheet that is finished, to a sheet that waits for them. */
  function leave(member: CrewMember) {
    waiting.delete(member);
    if (current?.member !== member) return;
    current = undefined;
    for (const next of [...waiting]) next.wake();
  }

  /**
   * Stops waking a sheet that is taken off the page. A sheet the cursors work on keeps them, to go on when it is back.
   * The crew lives as long as the page: the other language is another page, with a crew of its own.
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
