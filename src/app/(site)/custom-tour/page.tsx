import { CustomTourView } from "@/components/views/CustomTourView";
import { getSiteContent } from "@/lib/content";
import { pageMetadata } from "../page-metadata";

export const generateMetadata = () => pageMetadata("custom-tour");

export default async function Page() {
  return <CustomTourView content={await getSiteContent()} />;
}
