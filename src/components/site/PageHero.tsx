import Link from "next/link";
import { Emph } from "@/components/site/Emph";
import { HeroMedia } from "@/components/site/HeroMedia";

type Crumb = { label: string; href?: string };

type Props = {
  image: string | null;
  /** Optional background video; `image` is its poster and fallback. */
  video?: string | null;
  imageAlt: string;
  /** _underscored_ words are shown in italics. */
  title: string;
  text?: string;
  eyebrow?: string;
  crumbs?: Crumb[];
  minHeight?: string;
  children?: React.ReactNode;
};

/** Full-bleed photo hero used at the top of every inner page. */
export function PageHero({ image, video, imageAlt, title, text, eyebrow, crumbs, minHeight = "min-h-[480px] md:min-h-[580px]", children }: Props) {
  return (
    <section className={`surface-dark relative flex items-end overflow-hidden ${minHeight}`}>
      <HeroMedia image={image} imageAlt={imageAlt} video={video} />
      <div aria-hidden="true" className="hero-shade absolute inset-0" />
      <div className="wrap relative flex flex-col gap-5 pt-40 pb-14">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="text-xs uppercase tracking-[0.2em] opacity-85">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link href="/">Home</Link>
              </li>
              {crumbs.map((c) => (
                <li key={c.label} className="flex gap-2">
                  <span aria-hidden="true">/</span>
                  {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1 className="display-1 max-w-4xl">
          <Emph text={title} />
        </h1>
        {text && <p className="max-w-xl text-lg font-light opacity-90 md:text-[19px]">{text}</p>}
        {children}
      </div>
    </section>
  );
}
