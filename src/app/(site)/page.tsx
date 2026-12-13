import { HomeView } from "@/components/views/HomeView";
import { getSiteContent } from "@/lib/content";

export default async function HomePage() {
  return <HomeView content={await getSiteContent()} />;
}
