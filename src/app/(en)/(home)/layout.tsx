import type { ReactNode } from "react";

import { HomePage } from "@/components/HomePage";

// The cover and the sheets live in a layout shared by the home page and every sheet, so moving
// between them keeps them as they are.
// https://nextjs.org/docs/app/getting-started/layouts-and-pages#nesting-layouts
export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
  return <HomePage locale="en">{children}</HomePage>;
}
