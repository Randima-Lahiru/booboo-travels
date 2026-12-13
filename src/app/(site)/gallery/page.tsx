import { GalleryView } from "@/components/views/GalleryView";
import { getSiteContent } from "@/lib/content";
import { pageMetadata } from "../page-metadata";

export const generateMetadata = () => pageMetadata("gallery");

export default async function Page() {
  return <GalleryView content={await getSiteContent()} />;
}
