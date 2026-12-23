"use client";

import type { StepMarker } from "@/assembly";
import { pulls, tracks, wing, type Pull } from "@/components/education/bookModel";
import { followBook } from "@/components/education/followBook";

const sides = [-1, 1] as const;

type BookPosterProps = Readonly<{
  /** The initial letter of the page the book opens on. */
  initial: string;
  /** Marks the unseen path of each pull as the step a cursor pulls along. */
  pullSteps: Readonly<Record<Pull, StepMarker>>;
}>;

/**
 * A book that opens, turns a page and folds into a graduation cap, whose tassel then drops and
 * swings. The cursors pull its parts along unseen paths, and it follows them; without the cursors
 * it shows the cap.
 */
export function BookPoster({ initial, pullSteps }: BookPosterProps) {
  return (
    <svg
      // React calls the cleanup that the ref returns once the picture leaves the page:
      // https://react.dev/reference/react-dom/components/common#ref-callback
      ref={followBook}
      aria-hidden="true"
      viewBox="0 0 542 440"
      className="h-auto w-full stroke-light-ink"
      strokeWidth={4}
      strokeLinejoin="round"
    >
      <rect width="542" height="440" className="fill-lavender stroke-none" />
      <g data-part="book" transform="rotate(5 270 220)">
        <g data-part="cap">
          <path d="M146 171H394V310 Q270 255 146 310Z" className="fill-light-ink" />
          <path d="M146 310 Q270 242 394 310 Q270 391 146 310Z" className="fill-magenta" />
          <path d="M163 275Q269 230 376 275" strokeWidth="3.8" className="fill-none stroke-light-paper" />
        </g>
        {sides.map((side) => (
          <g key={side} data-part={`cover-${side}`} transform="translate(0 11)">
            <path d={wing(side, 1)} className={side < 0 ? "fill-cyan" : "fill-magenta"} />
          </g>
        ))}
        {sides.map((side) => (
          <g key={side} data-part={`face-${side}`} className="fill-light-paper">
            <path data-part={`edge-${side}`} d={wing(side, 1)} opacity="0" />
            <path d={wing(side, 1)} />
            <path data-part={`top-${side}`} d={wing(side, 1)} className="fill-light-ink stroke-none" />
          </g>
        ))}
        {/* Hidden in print, which shows every part of a sheet in full. */}
        <g data-part="pages" opacity="0" className="print:hidden">
          <g className="fill-light-ink stroke-none">
            <g transform="translate(95 185) skewY(4)">
              <text fontSize="84" className="font-display">
                {initial}
              </text>
              {Array.from({ length: 4 }, (_, index) => (
                <rect key={index} x="60" y={-60 + index * 17} width={index === 3 ? 60 : 88} height="4" />
              ))}
              {Array.from({ length: 6 }, (_, index) => (
                <rect key={index} x="1" y={24 + index * 16} width={index === 5 ? 91 : 147} height="4" />
              ))}
            </g>
            <g transform="translate(299 119) skewY(-6)">
              {Array.from({ length: 12 }, (_, index) => (
                <rect
                  key={index}
                  x="0"
                  y={9 + index * 16}
                  width={index === 11 ? 88 : index === 4 ? 107 : 138}
                  height="4"
                />
              ))}
            </g>
          </g>
          <path d="M400 86Q422 85 437 88V174L418 158L400 175Z" strokeWidth="3" className="fill-yellow" />
          {["fill-light-paper", "fill-yellow", "fill-light-paper"].map((fill, index) => (
            <path key={index} data-leaf="" strokeWidth="3.2" opacity="0" className={fill} />
          ))}
        </g>
        <g data-part="cord" className="fill-yellow">
          <g transform="translate(426 225)">
            <g data-swing="" className="rotate-[-5deg]">
              <g data-part="tassel">
                <path d="M0 0V103" strokeWidth="11" />
                <path d="M0 0V103" strokeWidth="5" className="stroke-yellow" />
                <path d="M-6 101L-17 153H17L6 101Z" strokeWidth="3.8" />
                <circle cy="98" r="9" />
                <path d="M-5 152L-2 124 M5 152L2 124" strokeWidth="2.4" className="fill-none" />
              </g>
            </g>
          </g>
          <line x1="270" y1="160" x2="426" y2="225" strokeWidth="12" strokeLinecap="round" />
          <line x1="270" y1="160" x2="426" y2="225" strokeWidth="5" strokeLinecap="round" className="stroke-yellow" />
          <circle cx="270" cy="160" r="11.5" strokeWidth="5" />
        </g>
      </g>
      <g className="fill-none stroke-none">
        {pulls.map((name) => (
          <path key={name} {...pullSteps[name]} data-part={`pull-${name}`} d={tracks[name].d} />
        ))}
      </g>
    </svg>
  );
}
