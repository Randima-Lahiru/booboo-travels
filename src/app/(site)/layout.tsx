import { ThemeStyle } from "@/components/site/ThemeStyle";
import { SiteFrame } from "@/components/views/SiteFrame";
import { getSiteContent } from "@/lib/content";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();
  return (
    <>
      <ThemeStyle theme={content.theme} />
      <SiteFrame content={content}>{children}</SiteFrame>
    </>
  );
}
