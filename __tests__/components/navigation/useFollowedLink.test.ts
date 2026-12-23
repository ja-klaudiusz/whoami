import { fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useFollowedLink } from "@/components/navigation/useFollowedLink";

const scrollIntoView = vi.fn<Element["scrollIntoView"]>();
const scrollTo = vi.fn();

/** A link that stays on the page: the test moves the address itself. */
function addLink(href: string) {
  const link = document.createElement("a");

  link.href = href;
  link.addEventListener("click", (event) => {
    event.preventDefault();
  });
  document.body.append(link);

  return link;
}

function addTarget(id: string) {
  const target = document.createElement("section");

  Object.assign(target, { id, tabIndex: -1 });
  document.body.append(target);

  return target;
}

beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView;
  vi.stubGlobal("scrollTo", scrollTo);
  history.replaceState(null, "", "/freelance/");
});

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  scrollIntoView.mockReset();
  scrollTo.mockReset();
});

describe("useFollowedLink", () => {
  it("remembers nothing before a link is followed", () => {
    const { result } = renderHook(() => useFollowedLink());

    expect(result.current.current).toBeNull();
  });

  it("remembers the address of a link to another sheet and leaves showing it to the router", () => {
    addTarget("sheet-tridid");
    const { result } = renderHook(() => useFollowedLink());

    fireEvent.click(addLink("/tridid/"));

    expect(result.current.current).toBe("/tridid/");
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(document.body).toHaveFocus();
  });

  it("shows the sheet of a link to the address already open and hands it the focus", () => {
    const target = addTarget("sheet-freelance");
    const { result } = renderHook(() => useFollowedLink());

    fireEvent.click(addLink("/freelance/"));

    expect(scrollIntoView.mock.contexts).toEqual([target]);
    expect(target).toHaveFocus();
    expect(result.current.current).toBeNull();
  });

  it("does nothing for a link to the address already open on a page without its sheet", () => {
    const { result } = renderHook(() => useFollowedLink());

    fireEvent.click(addLink("/freelance/"));

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(result.current.current).toBeNull();
  });

  it("leaves a link clicked with a modifier key to the browser", () => {
    const { result } = renderHook(() => useFollowedLink());

    fireEvent.click(addLink("/tridid/"), { ctrlKey: true });

    expect(result.current.current).toBeNull();
  });

  it("stops listening once it is gone", () => {
    const { result, unmount } = renderHook(() => useFollowedLink());
    const followedRef = result.current;

    unmount();
    fireEvent.click(addLink("/tridid/"));

    expect(followedRef.current).toBeNull();
  });
});
