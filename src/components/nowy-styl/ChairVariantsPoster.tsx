import { nowyStylStep } from "@/components/nowy-styl/nowyStylScenario";

const chair = "M107 293L104 156Q47 64 68 51Q76 40 95 64L155 154H239Q259 154 259 174L277 293H256L232 185H131L127 293Z";

/** Every chair stands a little to the right of the one before, and a little higher. */
const place = (index: number) => `translate(${index * 24 - 24} ${60 - index * 10})`;

/** One chair, a row of its variants, and the finish chosen in the end. */
export function ChairVariantsPoster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 340" className="h-auto w-full">
      <rect width="420" height="340" className="fill-blush" />
      <g className="stroke-light-ink" strokeWidth="3">
        <g {...nowyStylStep("original")}>
          <path transform={place(0)} d={chair} className="fill-magenta" />
        </g>
        <g {...nowyStylStep("variant-1")}>
          {/* Pasted as a copy of the first chair, it turns from its magenta to paper. */}
          <path
            transform={place(1)}
            d={chair}
            className="
              fill-[color-mix(in_srgb,var(--color-magenta),var(--color-light-paper)_calc(var(--recolor,1)*100%))]
            "
          />
        </g>
        {[2, 3, 4, 5].map((variant) => (
          <g key={variant} {...nowyStylStep(`variant-${variant}`)}>
            <path transform={place(variant)} d={chair} className="fill-light-paper" />
          </g>
        ))}
        <g {...nowyStylStep("finish")}>
          {/* Pasted as a copy of the white variants, it turns from paper to yellow. */}
          <path
            transform={place(6)}
            d={chair}
            className="
              fill-[color-mix(in_srgb,var(--color-light-paper),var(--color-yellow)_calc(var(--recolor,1)*100%))]
            "
          />
        </g>
      </g>
    </svg>
  );
}
