import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { ResumeDialog } from "@/components/ResumeDialog";
import { Work } from "@/components/Work";
import { getContent } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const content = await getContent();
  const { meta, hero, skills } = content;
  const marqueeItems = skills.flatMap((group) => group.items).slice(0, 9);
  if (marqueeItems.length === 0) marqueeItems.push("React", "Next.js", "TypeScript");

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header name={meta.name} role={meta.role} resumeUrl={hero.resumeUrl} />
      <main id="main">
        <Hero content={content} />
        <Marquee items={marqueeItems} />
        <Work content={content} />
        <About content={content} />
        <Experience content={content} />
        <Contact content={content} />
      </main>
      <Footer name={meta.name} role={meta.role} />
      <ResumeDialog url={hero.resumeUrl} name={meta.name} />
    </>
  );
}
