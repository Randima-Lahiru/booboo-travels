import { DestinationsView } from "@/components/views/DestinationsView";
import { getSiteContent } from "@/lib/content";
import { pageMetadata } from "../page-metadata";

export const generateMetadata = () => pageMetadata("destinations");

export default async function Page() {
  return <DestinationsView content={await getSiteContent()} />;
}
