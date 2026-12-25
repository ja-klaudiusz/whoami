import classNames from "classnames";

/** The small capitals of a sheet: the role, and the tools under the story. */
export const labelClasses = classNames(
  "font-mono leading-[1.4] font-medium tracking-[0.035em] uppercase",
  "text-fluid [--fluid-text:clamp(12px,1.19cqw,15px)]",
  "compact:[--fluid-text:clamp(11px,3.33cqw,13px)]",
);

/** The story of a sheet, and any text set as one. */
export const storyClasses = classNames(
  "max-w-[43ch]",
  "leading-[1.36] tracking-[-0.3px] text-pretty",
  "text-fluid [--fluid-text:clamp(17px,1.77cqw,22px)]",
  "compact:[--fluid-text:clamp(16px,5.25cqw,20px)]",
);
