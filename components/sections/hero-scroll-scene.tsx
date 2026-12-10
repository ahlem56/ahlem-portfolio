"use client";

import { useRef, type ReactNode } from "react";
import { useScroll } from "framer-motion";
import Hero from "@/components/sections/hero";

export default function HeroScrollScene({ children }: { children: ReactNode }) {
  const range = useRef<HTMLDivElement>(null);
  // Non-sticky, one-viewport ruler: progress does not depend on About's height.
  const { scrollYProgress } = useScroll({ target: range, offset: ["start start", "end start"] });
  return (
    <div id="home" className="hero-scroll-scene">
      <div ref={range} className="hero-scroll-range" aria-hidden="true" />
      <div className="hero-sticky"><Hero progress={scrollYProgress} /></div>
      <section id="about" className="hero-about-panel" aria-labelledby="about-title">{children}</section>
    </div>
  );
}
