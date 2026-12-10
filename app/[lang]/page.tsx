import ScrollProgress from "@/components/layout/scroll-progress";
import ManifestoFlow from "@/components/effects/manifesto-flow";
import HeroScrollScene from "@/components/sections/hero-scroll-scene";
import About from "@/components/sections/about";
import Stack from "@/components/sections/stack";
import Projects from "@/components/sections/projects";
import Roadmap from "@/components/sections/roadmap";
import Contact from "@/components/sections/contact";

export default function Home() {
  return (
    <>
      <ScrollProgress />

      <main className="bg-background relative">

        <HeroScrollScene><About /></HeroScrollScene>

        <div className="relative z-10 bg-background border-t border-border">

          <ManifestoFlow philosophy />

          <section id="stack">
            <Stack />
          </section>

          <ManifestoFlow reverse engineering />

          <section id="projects">
            <Projects />
          </section>

          <ManifestoFlow values />

          <section id="roadmap">
            <Roadmap />
          </section>

          <ManifestoFlow reverse opportunities />

          <section id="contact">
            <Contact />
          </section>

        </div>

      </main >
    </>
  );
}
