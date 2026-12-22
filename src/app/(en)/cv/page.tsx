import { CvPage } from "@/components/cv/CvPage";
import { getCvMetadata } from "@/i18n/metadata";

export function generateMetadata() {
  return getCvMetadata("en");
}

export default function Page() {
  return <CvPage locale="en" />;
}
