import { CvPage } from "@/components/cv/CvPage";
import { getCvMetadata } from "@/i18n/metadata";

export function generateMetadata() {
  return getCvMetadata("pl");
}

export default function Page() {
  return <CvPage locale="pl" />;
}
