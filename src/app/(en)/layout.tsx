import type { ReactNode } from "react";

import { RootDocument } from "@/components/RootDocument";
import { getRootMetadata } from "@/i18n/metadata";

export function generateMetadata() {
  return getRootMetadata("en");
}

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
