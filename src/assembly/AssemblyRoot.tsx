"use client";

import { useRef, type ReactNode } from "react";

import type { Scenario } from "@/assembly/scenario";
import { useAssembly } from "@/assembly/useAssembly";

type AssemblyRootProps = Readonly<{
  scenario: Scenario;
  className: string;
  children: ReactNode;
}>;

/** The element the cursors assemble. The only part of a sheet that runs in the browser. */
export function AssemblyRoot({ scenario, className, children }: AssemblyRootProps) {
  const ref = useRef<HTMLDivElement>(null);

  useAssembly(ref, scenario);

  return (
    <div ref={ref} data-assembly="" className={className}>
      {children}
    </div>
  );
}
