"use client";

import { LazyMotion } from "framer-motion";
import type { ReactNode } from "react";

// If the features fail to load, the error is reported and motion components stay in their initial
// state.
const loadFeatures = () =>
  import("@/components/motionFeatures").then(
    (module) => module.default,
    (error: unknown) => {
      reportError(error);

      return new Promise<never>(() => {
        // Never settles.
      });
    },
  );

type MotionProviderProps = Readonly<{
  children: ReactNode;
}>;

export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
