"use client";

import { L, LocalizedProps } from "@/components/ui/localized";



import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useLanguage } from "@/providers/language-provider";
import { AboutModal } from "@/components/modals/about-modal";
import { HangingProfile } from "@/components/widgets/hanging-profile";

type StatementWord = { text: string; accent: boolean };

function RevealWord({ word, index, count, progress }: {
  word: StatementWord; index: number; count: number; progress: MotionValue<number>;
}) {
  // Overlap four words for a fluid reading rhythm, rather than discrete flashes.
  const start = index / (count + 3);
  const end = (index + 4) / (count + 3);
  // A functional transform keeps this tied to the measured headline, avoiding
  // a native animation starting before the ancestor heading ref has attached.
  const opacity = useTransform(progress, value => Math.max(0, Math.min(1, (value - start) / (end - start))));
  return (
    <span className="about-word">
      <span className="about-word-base"><L>{word.text}</L></span>
      <motion.span className={`about-word-ink${word.accent ? " about-word-accent" : ""}`} style={{ opacity }}>
        <L>{word.text}</L>
      </motion.span>
    </span>
  );
}

export default function About() {
  const { content } = useLanguage();
  const about = content.about;
  const [isOpen, setIsOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const statement = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: statement, offset: ["start 0.88", "end 0.48"] });
  const words = about.headline.flatMap(sentence => sentence.text.split(" ").map(text => ({ text, accent: sentence.accent })));

  return (
    <div className="about-introduction">
      <div className="about-editorial-grid">
        <header className="about-section-marker">
          <span className="about-section-number"><L>{about.identifier}</L></span>
          <h2 id="about-title"><L>{about.title}</L></h2>
        </header>
        <div className="about-copy">
          <LocalizedProps><h3 ref={statement} className="about-statement" aria-label={about.headline.map(sentence => sentence.text).join(" ")}>
            <span aria-hidden="true">
              {words.map((word, index) => (
                <span key={`${index}-${word.text}`}>
                  <RevealWord word={word} index={index} count={words.length} progress={scrollYProgress} />
                  <L>{index < words.length - 1 ? " " : null}</L>
                </span>
              ))}
            </span>
          </h3></LocalizedProps>
          <div className="about-paragraphs">
            {about.paragraphs.map((paragraph, index) => (
              <motion.p key={paragraph} initial={{ opacity: 0.65, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-24px" }}
                transition={{ duration: 0.6, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}>
                <L>{paragraph}</L>
              </motion.p>
            ))}
          </div>
          <button ref={trigger} type="button" className="about-read-more" onClick={() => setIsOpen(true)}
            aria-haspopup="dialog" aria-expanded={isOpen}>
            <span><L>{about.cta}</L></span><ArrowRight size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="about-card-wrap"><HangingProfile /></div>
      </div>
      <AboutModal open={isOpen} onOpenChange={setIsOpen} returnFocusRef={trigger} />
    </div>
  );
}
