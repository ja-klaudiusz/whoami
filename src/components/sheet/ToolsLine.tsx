import { Fragment } from "react";

import type { StepMarker } from "@/assembly";
import { labelClasses } from "@/components/sheet/sheetClasses";
import type { SheetStep } from "@/components/sheet/sheetScenario";

type ToolsLineProps = Readonly<{
  /** Marks the line, its rule, each tool and each slash as steps. */
  step: (name: SheetStep) => StepMarker;
  /** The tools, set apart by slashes. */
  tools: string;
}>;

/** The tools of the chapter, each pasted on its own, and the slashes between them too. */
export function ToolsLine({ step, tools }: ToolsLineProps) {
  return (
    <div {...step("tools")} className={labelClasses}>
      <span {...step("tools-rule")} aria-hidden="true" className="mb-[1em] block border-t border-ink" />
      {/* Each tool and each slash is pasted on its own; a tool stays whole on its line, after its slash. */}
      {tools.split(" / ").map((tool, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <span className="inline-block">
            {index > 0 && (
              <>
                <span {...step(`slash-${index + 1}`)} className="inline-block">
                  /
                </span>{" "}
              </>
            )}
            <span {...step(`tool-${index + 1}`)} className="inline-block">
              {tool}
            </span>
          </span>
        </Fragment>
      ))}
    </div>
  );
}
