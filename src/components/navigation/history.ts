import type { useRouter } from "next/navigation";

import { chooseScrollBehavior, findTarget, scrollToPlace, show } from "@/components/navigation/scrolling";

type Router = ReturnType<typeof useRouter>;

// The router moves the address, so the page of the sheet renders its own title and metadata, while
// the sheets stay in the layout they share: https://nextjs.org/docs/app/api-reference/functions/use-router
const withoutScroll = { scroll: false } as const;

/**
 * Where the visitor stopped last, kept by the tab for a reload, since the router keeps nothing of
 * its own in the entries: https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
 */
const placeKey = "sheet-place";

/** The address the router was asked for last, until Back or Forward moves away from it. */
let awaitedPath: string | null = null;

/** The address of the link followed last, until the visitor stops. */
let followedPath: string | null = null;

type Step = Readonly<{ path: string; replace: boolean }>;

/**
 * The steps asked for while the router is still on its way, taken in their turn, since the router
 * drops a step on its way once it starts the next one.
 */
let waitingSteps: Step[] = [];

/**
 * The sheet where the visitor stopped while the router was on its way, and the scroll there. It
 * counts once the router arrives, unless the page has moved on since, which brings a stop of its
 * own: a browser can stand still for a moment before the scroll of the next link starts.
 */
let waitingStop: Readonly<{ path: string; scrollY: number }> | null = null;

/** The address in view, also while the router is still on its way there. */
function getAddress() {
  return waitingSteps.at(-1)?.path ?? awaitedPath ?? location.pathname;
}

function isOnTheWay() {
  return awaitedPath !== null && awaitedPath !== location.pathname;
}

/** The router is on its way, or has arrived with steps still waiting for their turn. */
function isBusy() {
  return isOnTheWay() || waitingSteps.length > 0;
}

function go(router: Router, step: Step) {
  awaitedPath = step.path;
  if (step.replace) router.replace(step.path, withoutScroll);
  else router.push(step.path, withoutScroll);
}

/** Takes the address to the path, or leaves the step for its turn while the router is busy. */
function takeStep(router: Router, step: Step) {
  if (isBusy()) waitingSteps.push(step);
  else go(router, step);
}

/**
 * Takes the address to the sheet where the visitor stopped: a step of its own, or the step of the
 * link they cut short. The address already there stays.
 */
function settleStop(router: Router, path: string) {
  const followed = followedPath;

  followedPath = null;
  if (path !== getAddress()) takeStep(router, { path, replace: followed !== null });
}

/**
 * Takes the next step asked for while the router was on its way, once it arrives, and after the
 * last one the stop made meanwhile, if the page still stands there.
 */
export function takeWaitingStep(router: Router) {
  if (isOnTheWay()) return;
  const step = waitingSteps.shift();

  if (step) {
    go(router, step);

    return;
  }

  const stop = waitingStop;

  waitingStop = null;
  if (stop?.scrollY === window.scrollY) settleStop(router, stop.path);
}

/** Where the visitor stopped last in the sheet of the path, if they stopped there. */
export function readPlace(path: string) {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(placeKey) ?? "null");

    if (typeof saved !== "object" || saved === null || !("path" in saved) || saved.path !== path) return;

    return "place" in saved && typeof saved.place === "number" ? saved.place : undefined;
  } catch {
    // A tab that keeps no storage, or something else in it, leaves no place to return to.
  }
}

function savePlace(path: string, place: number) {
  try {
    sessionStorage.setItem(placeKey, JSON.stringify({ path, place }));
  } catch {
    // A tab that keeps no storage opens at the sheet of the address after a reload.
  }
}

/** Keeps the place where the visitor stopped, and takes the address there in its turn. */
export function followStop(router: Router, path: string, place: number) {
  savePlace(path, place);
  if (isBusy()) waitingStop = { path, scrollY: window.scrollY };
  else settleStop(router, path);
}

/**
 * Leads to the sheet of the path with a step of its own, unless the address is there already, and
 * hands it the focus.
 */
export function moveToSheet(router: Router, path: string, target: HTMLElement) {
  if (path !== getAddress()) {
    waitingStop = null;
    followedPath = path;
    takeStep(router, { path, replace: false });
  }

  show(path, target, chooseScrollBehavior());
  target.focus({ preventScroll: true });
}

/** Forgets the addresses asked for, once Back or Forward takes the history elsewhere. */
export function forgetAddress() {
  awaitedPath = null;
  followedPath = null;
  waitingSteps = [];
  waitingStop = null;
}

/** Shows the sheet of the address, or the place given, where a reload opens the page. */
export function returnToPlace(behavior: ScrollBehavior, place?: number) {
  const path = location.pathname;
  const target = findTarget(path);

  if (!target) return;

  if (place === undefined) show(path, target, behavior);
  else scrollToPlace(target, place, behavior);

  return target;
}
