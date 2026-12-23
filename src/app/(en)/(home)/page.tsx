import { ProfilePageJsonLd } from "@/components/ProfilePageJsonLd";
import { getHomeMetadata } from "@/i18n/metadata";

export function generateMetadata() {
  return getHomeMetadata("en");
}

export default function Page() {
  return <ProfilePageJsonLd locale="en" />;
}
