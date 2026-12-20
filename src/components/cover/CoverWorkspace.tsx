"use client";

import { useRef, type ReactNode } from "react";

import { useCoverAssembly } from "@/hooks/useCoverAssembly";

type CoverWorkspaceProps = Readonly<{
  children: ReactNode;
}>;

export function CoverWorkspace({ children }: CoverWorkspaceProps) {
  const ref = useRef<HTMLDivElement>(null);
  useCoverAssembly(ref);

  return (
    <div
      ref={ref}
      data-assembly=""
      className="relative flex min-h-[calc(100svh-var(--spacing-head))] flex-col overflow-clip print:min-h-0 print:**:opacity-100! print:**:[clip-path:none]!"
    >
      {children}
    </div>
  );
}
