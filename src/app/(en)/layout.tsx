import type { ReactNode } from "react";

import { RootDocument } from "@/components/RootDocument";

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
