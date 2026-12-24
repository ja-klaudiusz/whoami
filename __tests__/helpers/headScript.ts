import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

/** Renders an element to markup, as a browser reads it, and finds the script it carries. */
export function renderHeadScript(element: ReactElement) {
  const page = new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
  const script = page.querySelector("script");

  if (script === null) throw new Error("The element renders no script.");

  return script;
}

/** Runs the inline script of an element the way a browser does while it reads the page. */
export function runHeadScript(element: ReactElement) {
  const { text: source } = renderHeadScript(element);

  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- runs it as a browser
  const script = new Function(source) as () => void;

  script();
}
