import type { ReactNode } from "react";

import { RootDocument } from "@/components/RootDocument";

export { viewport } from "@/config/viewport";

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument locale="pl">{children}</RootDocument>;
}
