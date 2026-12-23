import type { Action, GlyphPoint, StepElement } from "@/assembly/engine/actions/action";

// The right edge of every character, so a typing cursor can stop on a real glyph.
function glyphPoints(element: StepElement, origin: DOMRect): GlyphPoint[] {
  const text = element.firstChild;

  if (!(text instanceof Text)) throw new Error(`A typed step must hold plain text: ${element.dataset.step}`);
  const range = document.createRange();
  const points: GlyphPoint[] = [];

  for (let index = 0; index < text.length; index++) {
    range.setStart(text, index);
    range.setEnd(text, index + 1);
    const { left, right, top, height } = range.getBoundingClientRect();

    if (index === 0) points.push({ x: left - origin.left, y: top - origin.top, height });
    points.push({ x: right - origin.left, y: top - origin.top, height });
  }

  return points;
}

// Everything above the cursor's line, and its line up to the cursor, relative to the step.
function clipTyped(amount: number, cursor: GlyphPoint, left: number, top: number) {
  if (amount === 0) return "inset(100%)";
  if (amount === 1) return "none";
  const x = cursor.x - left;
  const y = cursor.y - top;
  const bottom = y + cursor.height + 1;

  return `polygon(-2px -2px,102% -2px,102% ${y}px,${x}px ${y}px,${x}px ${bottom}px,-2px ${bottom}px)`;
}

/** The cursor types the text of the step glyph by glyph, and the text shows up to the cursor. */
export const typeAction: Action = {
  builds: true,
  prepare: ({ element, origin, left, top }) => {
    const lines = glyphPoints(element, origin);
    const at = (amount: number) => lines[Math.floor(amount * (lines.length - 1))];

    return {
      at,
      lines,
      render: ({ amount }) => {
        element.style.clipPath = clipTyped(amount, at(amount), left, top);
      },
    };
  },
};
