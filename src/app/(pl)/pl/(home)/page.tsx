import { ProfilePageJsonLd } from "@/components/ProfilePageJsonLd";
import { getHomeMetadata } from "@/i18n/metadata";

export function generateMetadata() {
  return getHomeMetadata("pl");
}

export default function Page() {
  return <ProfilePageJsonLd locale="pl" />;
}
