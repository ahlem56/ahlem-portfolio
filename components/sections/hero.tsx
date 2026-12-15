"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import CvDownload from "@/components/widgets/cv-download";


import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import {
  motion, useMotionTemplate, useMotionValueEvent, useReducedMotion,
  useTransform, type MotionValue, type Variants,
} from "framer-motion";
import { useLanguage } from "@/providers/language-provider";
import { profile } from "@/contents/profile";
import { HERO_ENTRANCE as timing, useHeroEntrance } from "@/providers/hero-motion-provider";
import { useSectionNavigation } from "@/hooks/use-section-navigation";

// One shared clock; scroll and entrance transforms use separate wrappers.
const ease = [0.22, 1, 0.36, 1] as const;
const reveal = (delay: number): Variants => ({
  hidden: { opacity: 0, y: 16, clipPath: "inset(0 0 100% 0)" },
  visible: { opacity: 1, y: 0, clipPath: "inset(0)", transition: { delay, duration: 1, ease } },
  still: { opacity: 1, y: 0, clipPath: "inset(0)", transition: { duration: 0 } },
});
const portraitReveal: Variants = {
  hidden: { opacity: 0, filter: "blur(16px)", scale: 0.97 },
  visible: { opacity: 1, filter: "blur(0px)", scale: 1, transition: { delay: timing.portrait, duration: 1.65, ease } },
  still: { opacity: 1, filter: "blur(0px)", scale: 1, transition: { duration: 0 } },
};

export default function Hero({ progress }: { progress: MotionValue<number> }) {
  const { language } = useLanguage();
  const controls = useHeroEntrance();
  const section = useRef<HTMLElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const navigate = useSectionNavigation();
  const headlineBlur = useTransform(progress, [0, 0.65, 1], [0, 14, 18]);
  const headlineFilter = useMotionTemplate`blur(${headlineBlur}px)`;
  const headlineOpacity = useTransform(progress, [0, 0.35, 0.8], [1, 0.6, 0]);
  const headlineY = useTransform(progress, [0, 0.8], [0, -120]);
  const portraitScale = useTransform(progress, [0, 1], [1, 1.35]);
  const portraitBlur = useTransform(progress, [0, 0.45, 1], [0, 0, 10]);
  const portraitFilter = useMotionTemplate`blur(${portraitBlur}px)`;
  const portraitOpacity = useTransform(progress, [0, 0.5, 0.95], [1, 1, 0]);
  const detailsOpacity = useTransform(progress, [0, 0.22], [1, 0]);

  useMotionValueEvent(progress, "change", value => {
    if (!section.current) return;
    if (details.current) details.current.inert = !reducedMotion && value > 0.2;
    // Covered controls must not remain in keyboard navigation behind About.
    section.current.inert = value >= 0.98;
    if (value >= 0.98) section.current.setAttribute("aria-hidden", "true");
    else section.current.removeAttribute("aria-hidden");
  });

  return (
    <motion.section ref={section} className="cinematic-hero" aria-labelledby="hero-title"
      initial="hidden" animate={controls}>
      <a className="hero-skip" href="#about" onClick={event => navigate(event, "about")}><L>Skip introduction</L></a>
      <div className="hero-grain" aria-hidden="true" />
      <motion.div className="hero-wordmark" style={{ filter: headlineFilter, opacity: headlineOpacity, y: headlineY }}>
        <motion.p className="hero-intro" variants={reveal(timing.introduction)}><L>
          Building intelligent systems that solve real-world problems.
        </L></motion.p>
        <motion.h1 id="hero-title" variants={reveal(timing.headline)}>{language === 'fr' ? <>Ingénieure <span>en IA</span><br className="hero-title-break" /> et génie logiciel</> : <>AI <span>&amp;</span> Software{" "}<br className="hero-title-break" />Engineer</>}</motion.h1>
      </motion.div>
      <motion.div className="hero-portrait" style={{ scale: portraitScale, filter: portraitFilter, opacity: portraitOpacity }}>
        <motion.div className="hero-portrait-entrance" variants={portraitReveal}>
          <LocalizedProps><Image src={profile.portrait} alt="Ahlem Bouchahoua, AI and Software Engineer"
            fill priority sizes="(max-width: 480px) 100vw, (max-width: 800px) 480px, 640px"
            className="hero-photo" /></LocalizedProps>
        </motion.div>
      </motion.div>
      <motion.div ref={details} className="hero-details" style={{ opacity: detailsOpacity }}>
        <motion.div className="hero-quick-links" variants={reveal(timing.details)}>
          <a className="hero-work" href="#projects" onClick={event => navigate(event, "projects")}><L>
            Explore my work </L><ArrowUpRight size={18} aria-hidden="true" />
          </a>
          <CvDownload className="hero-cv" />
        </motion.div>
        <motion.div className="hero-footer" variants={reveal(timing.details)}>
          <span><L>Portfolio </L><span aria-hidden="true"><L>&copy;</L></span>2026</span>
          <span><L>Artificial Intelligence </L><span aria-hidden="true"><L>&middot;</L></span><L> Software Engineering</L></span>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
