import { HomePage } from "@/components/HomePage";
import { getHomeMetadata } from "@/i18n/metadata";

export function generateMetadata() {
  return getHomeMetadata("pl");
}

export default function Page() {
  return <HomePage locale="pl" />;
}
