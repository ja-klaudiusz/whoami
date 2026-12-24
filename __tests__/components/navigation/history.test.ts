import type { useRouter } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  followStop,
  forgetAddress,
  moveToSheet,
  readPlace,
  returnToPlace,
  takeWaitingStep,
} from "@/components/navigation/history";
import { scrollToPlace, show } from "@/components/navigation/scrolling";

vi.mock("@/components/navigation/scrolling", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/components/navigation/scrolling")>()),
  chooseScrollBehavior: () => "smooth",
  scrollToPlace: vi.fn(),
  show: vi.fn(),
}));

const push = vi.fn();
const replace = vi.fn();
const router = { push, replace } as unknown as ReturnType<typeof useRouter>;
const withoutScroll = { scroll: false };

/** The router arrives at the address it was on its way to. */
function arrive(path: string) {
  history.replaceState(null, "", path);
}

function addSheet(id: string) {
  const sheet = document.createElement("section");

  sheet.id = id;
  sheet.tabIndex = -1;
  document.body.append(sheet);

  return sheet;
}

beforeEach(() => {
  history.replaceState(null, "", "/freelance/");
});

afterEach(() => {
  document.body.replaceChildren();
  sessionStorage.clear();
  forgetAddress();
  vi.clearAllMocks();
});

describe("readPlace", () => {
  it("reads where the visitor stopped last in the sheet of the path", () => {
    followStop(router, "/freelance/", 0.25);

    expect(readPlace("/freelance/")).toBe(0.25);
    expect(readPlace("/tridid/")).toBeUndefined();
  });

  it.each([
    ["nothing kept", null],
    ["a place that is no number", JSON.stringify({ path: "/freelance/", place: "0.25" })],
    ["no place", JSON.stringify({ path: "/freelance/" })],
    ["something else", "[1]"],
    ["no JSON", "{"],
  ])("reads nothing from %s", (_, saved) => {
    if (saved !== null) sessionStorage.setItem("sheet-place", saved);

    expect(readPlace("/freelance/")).toBeUndefined();
  });

  it("reads nothing from a tab that keeps no storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    expect(readPlace("/freelance/")).toBeUndefined();
  });
});

describe("followStop", () => {
  it("takes the address to the sheet where the visitor stopped with a step of its own", () => {
    followStop(router, "/tridid/", 0.5);

    expect(push).toHaveBeenCalledExactlyOnceWith("/tridid/", withoutScroll);
    expect(replace).not.toHaveBeenCalled();
    expect(readPlace("/tridid/")).toBe(0.5);
  });

  it("leaves the address already there, and keeps the new place", () => {
    followStop(router, "/freelance/", 0.75);

    expect(push).not.toHaveBeenCalled();
    expect(readPlace("/freelance/")).toBe(0.75);
  });

  it("takes no second step to the address the router is still on its way to", () => {
    followStop(router, "/tridid/", 0.5);
    followStop(router, "/tridid/", 0.6);

    expect(push).toHaveBeenCalledOnce();
  });

  it("settles a link at the sheet it led to, and takes a step for the next stop", () => {
    moveToSheet(router, "/tridid/", addSheet("sheet-tridid"));
    push.mockClear();
    arrive("/tridid/");

    followStop(router, "/tridid/", 0.5);
    followStop(router, "/healook/", 0.5);

    expect(replace).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledExactlyOnceWith("/healook/", withoutScroll);
  });

  it("takes over the step of a link the visitor cut short", () => {
    moveToSheet(router, "/education/", addSheet("sheet-education"));
    push.mockClear();
    arrive("/education/");

    followStop(router, "/tridid/", 0.5);

    expect(replace).toHaveBeenCalledExactlyOnceWith("/tridid/", withoutScroll);
    expect(push).not.toHaveBeenCalled();
  });

  it("still follows the sheet in a tab that keeps no storage", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError");
    });

    followStop(router, "/tridid/", 0.5);

    expect(push).toHaveBeenCalledExactlyOnceWith("/tridid/", withoutScroll);
  });
});

describe("moveToSheet", () => {
  it("leads to the sheet with a step of its own, and hands it the focus", () => {
    const target = addSheet("sheet-tridid");

    moveToSheet(router, "/tridid/", target);

    expect(push).toHaveBeenCalledExactlyOnceWith("/tridid/", withoutScroll);
    expect(show).toHaveBeenCalledExactlyOnceWith("/tridid/", target, "smooth");
    expect(target).toHaveFocus();
  });

  it("takes no step to the address already there, or on its way, and still shows its sheet", () => {
    const freelance = addSheet("sheet-freelance");
    const tridid = addSheet("sheet-tridid");

    moveToSheet(router, "/freelance/", freelance);
    moveToSheet(router, "/tridid/", tridid);
    moveToSheet(router, "/tridid/", tridid);

    expect(push).toHaveBeenCalledExactlyOnceWith("/tridid/", withoutScroll);
    expect(show).toHaveBeenCalledTimes(3);
    expect(tridid).toHaveFocus();
  });
});

describe("takeWaitingStep", () => {
  it("takes each link followed while the router is on its way, in its turn, once it arrives", () => {
    const tridid = addSheet("sheet-tridid");
    const healook = addSheet("sheet-healook");

    moveToSheet(router, "/tridid/", tridid);
    moveToSheet(router, "/healook/", healook);
    takeWaitingStep(router);

    expect(push).toHaveBeenCalledExactlyOnceWith("/tridid/", withoutScroll);
    expect(show).toHaveBeenLastCalledWith("/healook/", healook, "smooth");
    expect(healook).toHaveFocus();

    arrive("/tridid/");
    takeWaitingStep(router);
    takeWaitingStep(router);

    expect(push).toHaveBeenCalledTimes(2);
    expect(push).toHaveBeenLastCalledWith("/healook/", withoutScroll);
  });

  it("takes over the step of a link cut short while the router is on its way, once it arrives", () => {
    moveToSheet(router, "/education/", addSheet("sheet-education"));
    followStop(router, "/tridid/", 0.5);

    expect(replace).not.toHaveBeenCalled();
    expect(readPlace("/tridid/")).toBe(0.5);

    arrive("/education/");
    takeWaitingStep(router);

    expect(replace).toHaveBeenCalledExactlyOnceWith("/tridid/", withoutScroll);
  });

  it("leaves a stop made while the router is on its way, once the page has moved on since", () => {
    moveToSheet(router, "/education/", addSheet("sheet-education"));
    followStop(router, "/", 0);
    vi.spyOn(window, "scrollY", "get").mockReturnValue(1200);

    arrive("/education/");
    takeWaitingStep(router);

    expect(replace).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledOnce();
  });

  it("drops a stop made while the router is on its way, once the visitor follows a link", () => {
    moveToSheet(router, "/education/", addSheet("sheet-education"));
    followStop(router, "/", 0);
    moveToSheet(router, "/tridid/", addSheet("sheet-tridid"));

    arrive("/education/");
    takeWaitingStep(router);
    arrive("/tridid/");
    takeWaitingStep(router);

    expect(push.mock.calls).toEqual([
      ["/education/", withoutScroll],
      ["/tridid/", withoutScroll],
    ]);
    expect(replace).not.toHaveBeenCalled();
  });

  it("keeps the turn of the steps and the stop until the waiting steps are taken", () => {
    moveToSheet(router, "/tridid/", addSheet("sheet-tridid"));
    moveToSheet(router, "/healook/", addSheet("sheet-healook"));
    arrive("/tridid/");
    followStop(router, "/healook/", 0.5);
    moveToSheet(router, "/education/", addSheet("sheet-education"));

    expect(push).toHaveBeenCalledOnce();

    takeWaitingStep(router);
    arrive("/healook/");
    takeWaitingStep(router);

    expect(push).toHaveBeenLastCalledWith("/education/", withoutScroll);
  });

  it("takes no step with none waiting", () => {
    takeWaitingStep(router);

    expect(push).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});

describe("forgetAddress", () => {
  it("drops the steps still waiting, once Back or Forward takes the history elsewhere", () => {
    moveToSheet(router, "/tridid/", addSheet("sheet-tridid"));
    moveToSheet(router, "/healook/", addSheet("sheet-healook"));
    push.mockClear();

    forgetAddress();
    takeWaitingStep(router);

    expect(push).not.toHaveBeenCalled();
  });

  it("lets Back and Forward take the history elsewhere, with no link to settle", () => {
    moveToSheet(router, "/education/", addSheet("sheet-education"));
    push.mockClear();
    history.replaceState(null, "", "/freelance/");

    forgetAddress();
    followStop(router, "/education/", 0.5);

    expect(push).toHaveBeenCalledExactlyOnceWith("/education/", withoutScroll);
    expect(replace).not.toHaveBeenCalled();
  });
});

describe("returnToPlace", () => {
  it("returns to the place given in the sheet of the address", () => {
    const target = addSheet("sheet-freelance");

    expect(returnToPlace("instant", 0.25)).toBe(target);
    expect(scrollToPlace).toHaveBeenCalledExactlyOnceWith(target, 0.25, "instant");
    expect(show).not.toHaveBeenCalled();
  });

  it("shows the sheet of the address without a place", () => {
    const target = addSheet("sheet-freelance");

    expect(returnToPlace("smooth")).toBe(target);
    expect(show).toHaveBeenCalledExactlyOnceWith("/freelance/", target, "smooth");
    expect(scrollToPlace).not.toHaveBeenCalled();
  });

  it("does nothing on a page without the sheet of the address", () => {
    history.replaceState(null, "", "/tridid/");

    expect(returnToPlace("smooth", 0.25)).toBeUndefined();
    expect(show).not.toHaveBeenCalled();
    expect(scrollToPlace).not.toHaveBeenCalled();
  });
});
