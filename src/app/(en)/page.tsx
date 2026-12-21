import { HomePage } from "@/components/HomePage";
import { getHomeMetadata } from "@/i18n/metadata";

export function generateMetadata() {
  return getHomeMetadata("en");
}

export default function Page() {
  return <HomePage locale="en" />;
}
