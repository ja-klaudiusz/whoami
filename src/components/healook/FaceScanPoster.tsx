import { healookStep } from "@/components/healook/healookScenario";

/**
 * The points the face is measured by: the eyes, the tip of the nose and the corners of the mouth.
 */
const landmarks = [
  [170, 145],
  [250, 145],
  [210, 183],
  [173, 210],
  [247, 210],
] as const;

/**
 * A face in the finder of a camera, scanned by a beam, measured by its landmarks and the mesh
 * between them.
 */
export function FaceScanPoster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 420 340" className="h-auto w-full">
      <rect width="420" height="340" className="fill-sage" />
      <g className="fill-none stroke-light-ink" strokeWidth="2">
        <path {...healookStep("finder")} d="M94 111V54H150M270 54H326V111M326 229V286H270M150 286H94V229" />
        <g {...healookStep("face")}>
          <ellipse cx="210" cy="165" rx="90" ry="116" />
          <path d="M148 140q18-17 42 0M230 140q24-17 42 0M210 153l-9 33h18M173 211q38 34 74 0" />
        </g>
        <path
          {...healookStep("mesh")}
          d="M170 146L210 183 250 146M171 146L173 210 210 183 247 210 250 146"
          strokeDasharray="3 4"
        />
        <g {...healookStep("beam")}>
          <path d="M69 169H351" strokeWidth="3" className="stroke-magenta" />
        </g>
      </g>
      <g {...healookStep("landmarks")} className="fill-black">
        {landmarks.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="6" />
        ))}
      </g>
    </svg>
  );
}
