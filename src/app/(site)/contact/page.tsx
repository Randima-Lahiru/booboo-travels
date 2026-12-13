import { ContactView } from "@/components/views/ContactView";
import { getSiteContent } from "@/lib/content";
import { pageMetadata } from "../page-metadata";

export const generateMetadata = () => pageMetadata("contact");

export default async function Page() {
  return <ContactView content={await getSiteContent()} />;
}
