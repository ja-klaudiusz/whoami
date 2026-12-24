import classNames from "classnames";

import portrait from "@/assets/portrait.jpg";
import { ProofTarget } from "@/components/print/ProofTarget";

// The middle of the target, and the photo a little inside its circle.
const center = { x: 180, y: 109 };
const radius = 96;

// Three ink plates under the photo, offset like the inks of the name on the cover, so they show
// only at its edge. They blend with each other and the paper, to black under the photo.
const plates = [
  { fill: "fill-cyan", x: -4, y: 1.8 },
  { fill: "fill-magenta", x: 4, y: -1.4 },
  { fill: "fill-yellow", x: 1.2, y: 4 },
];

type CvPortraitProps = Readonly<{
  className: string;
}>;

/**
 * The author's photo in the frame of a printer's target. Beside the name, it adds nothing to read.
 */
export function CvPortrait({ className }: CvPortraitProps) {
  return (
    <ProofTarget className={className}>
      <defs>
        <clipPath id="cv-portrait">
          <circle cx={center.x} cy={center.y} r={radius} />
        </clipPath>
      </defs>
      {plates.map(({ fill, x, y }) => (
        <circle
          key={fill}
          cx={center.x + x}
          cy={center.y + y}
          r={radius}
          className={classNames("mix-blend-multiply dark:mix-blend-screen", fill)}
        />
      ))}
      <image
        href={portrait.src}
        x={center.x - radius}
        y={center.y - radius}
        width={radius * 2}
        height={radius * 2}
        clipPath="url(#cv-portrait)"
      />
    </ProofTarget>
  );
}
