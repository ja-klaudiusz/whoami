import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/** Runs the inline script of an element the way a browser does while it reads the page. */
export function runHeadScript(element: ReactElement) {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
  const source = page.querySelector("script")?.textContent;

  if (source === undefined) throw new Error("The element renders no script.");

  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- runs it as a browser
  const script = new Function(source) as () => void;

  script();
}
