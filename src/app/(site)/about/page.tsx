import { AboutView } from "@/components/views/AboutView";
import { getSiteContent } from "@/lib/content";
import { pageMetadata } from "../page-metadata";

export const generateMetadata = () => pageMetadata("about");

export default async function Page() {
  return <AboutView content={await getSiteContent()} />;
}
