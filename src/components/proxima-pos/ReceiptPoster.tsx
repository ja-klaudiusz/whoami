import { proximaPosStep } from "@/components/proxima-pos/proximaPosScenario";

/** The bars of the barcode, each one, two or three units wide. */
const bars = Array.from({ length: 49 }, (_, bar) => ({ x: 114 + 3.95 * bar, width: (bar % 3) + 1 }));

type ReceiptPosterProps = Readonly<{
  /** The header of the kitchen ticket, with the time of the order. */
  ticket: string;
  /** The number of the order. */
  order: string;
}>;

/**
 * A kitchen printer, and the ticket it prints for an order: its header, its number and its
 * barcode.
 */
export function ReceiptPoster({ ticket, order }: ReceiptPosterProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 340" className="h-auto w-full">
      <rect width="420" height="340" className="fill-coral" />
      <path {...proximaPosStep("printer")} d="M72 30h276v51H72Z" className="fill-black" />
      <g transform="rotate(5 210 170)">
        <path
          {...proximaPosStep("receipt")}
          d="M92 54H328V303l-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-12 8-12-8-8 8Z"
          className="fill-light-paper"
        />
        <g {...proximaPosStep("kitchen")}>
          <text x="111" y="95" fontSize="16" className="fill-black font-mono">
            {ticket}
          </text>
          <path
            d="M111 111h196m-196 103h196"
            strokeDasharray="6 4"
            strokeWidth="2"
            className="fill-none stroke-light-ink"
          />
        </g>
        <text {...proximaPosStep("order")} x="113" y="196" fontSize="82" className="fill-black font-display">
          {order}
        </text>
        <g {...proximaPosStep("barcode")} className="stroke-light-ink">
          {bars.map(({ x, width }) => (
            <path key={x} d={`M${x} 234v31`} strokeWidth={width} />
          ))}
        </g>
      </g>
    </svg>
  );
}
