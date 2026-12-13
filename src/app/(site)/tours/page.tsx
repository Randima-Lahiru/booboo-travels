import { ToursView } from "@/components/views/ToursView";
import { getSiteContent } from "@/lib/content";
import { pageMetadata } from "../page-metadata";

export const generateMetadata = () => pageMetadata("tours");

export default async function Page() {
  return <ToursView content={await getSiteContent()} />;
}
