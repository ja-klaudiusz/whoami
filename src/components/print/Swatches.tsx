const inkClasses = ["bg-cyan", "bg-magenta", "bg-yellow", "bg-ink"];

type SwatchesProps = Readonly<{
  withKey?: boolean;
}>;

export function Swatches({ withKey = true }: SwatchesProps) {
  return (
    <span className="flex" aria-hidden="true">
      {inkClasses.map((ink) => (
        <i key={ink} data-ink="" className={`size-3 compact:size-2.75 ${ink} ${withKey ? "" : "last:hidden"}`} />
      ))}
    </span>
  );
}
