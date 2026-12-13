"use client";

import { L } from "@/components/ui/localized";



import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/providers/language-provider";
import { profile } from "@/contents/profile";

const Separator = ({ philosophy = false }: { philosophy?: boolean }) => (
  <div className={`aspect-square h-3 w-3 rounded-full sm:h-4 sm:w-4 md:h-5 md:w-5 xl:h-6 xl:w-6 ${philosophy ? "shrink-0 bg-[#8a927f]/65" : "bg-foreground/10"}`} />
);

export default function ManifestoFlow({ reverse = false, philosophy = false, engineering = false, values = false, opportunities = false }: { reverse?: boolean; philosophy?: boolean; engineering?: boolean; values?: boolean; opportunities?: boolean }) {
  const { content, t } = useLanguage();
  const viewport = useRef<HTMLDivElement>(null);
  const cycle = useRef<HTMLDivElement>(null);
  const [loop, setLoop] = useState({ copies: 4, duration: 60 });
  const personalized = philosophy || engineering || values || opportunities;
  const manifestoItems = (opportunities ? ["NEW CHALLENGES", "NEW POSSIBILITIES"] : values ? ["CURIOSITY", "EXCELLENCE", "GROWTH"] : engineering ? ["CONCEPT", "ARCHITECTURE", "SOLUTION"] : philosophy ? profile.philosophy : content.manifesto).map(t);

  useEffect(() => {
    if (!personalized || !viewport.current || !cycle.current) return;
    let active = true;
    const measure = () => {
      if (!active || !cycle.current || !viewport.current) return;
      const firstItem = cycle.current.firstElementChild;
      const word = firstItem?.firstElementChild;
      const separator = firstItem?.lastElementChild;
      if (!firstItem || !word || !separator) return;
      const width = cycle.current.getBoundingClientRect().width;
      if (!width) return;
      const copies = Math.max(2, Math.ceil(viewport.current.clientWidth / width) + 1);
      // Match the original 60-second track's pixels/second, rather than making
      // shorter copy noticeably slower. No old template copy enters the DOM.
      const font = getComputedStyle(word);
      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;
      context.font = `${font.fontWeight} ${font.fontSize} ${font.fontFamily}`;
      const itemGap = parseFloat(getComputedStyle(firstItem).columnGap);
      const cycleStyle = getComputedStyle(cycle.current);
      const outerGap = parseFloat(cycleStyle.columnGap);
      const dotWidth = separator.getBoundingClientRect().width;
      const originalWidth = content.manifesto.reduce((sum, text) => sum + context.measureText(text).width + dotWidth + itemGap, 0)
        + Math.max(0, content.manifesto.length - 1) * outerGap + parseFloat(cycleStyle.paddingRight);
      const originalSpeed = Math.max(viewport.current.clientWidth, originalWidth) / 60;
      const duration = copies * width / originalSpeed;
      setLoop(previous => previous.copies === copies && Math.abs(previous.duration - duration) < 0.01
        ? previous : { copies, duration });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(viewport.current);
    observer.observe(cycle.current);
    measure();
    void document.fonts.ready.then(measure);
    return () => { active = false; observer.disconnect(); };
  }, [personalized, content.manifesto]);

  const items = (key: string) => manifestoItems.map((item, index) => (
    <div key={`${key}-${index}`} className={`flex items-center gap-8 xl:gap-16${opportunities ? " motion-reduce:max-w-full" : ""}`}>
      <span className={`text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold uppercase whitespace-nowrap ${personalized ? "text-[#8a927f]" : "text-foreground/25"}${opportunities ? " motion-reduce:min-w-0 motion-reduce:whitespace-normal" : ""}`}>
        <L>{item}</L>
      </span>
      <Separator philosophy={personalized} />
    </div>
  ));

  return (
    <div ref={viewport} className={`relative w-full overflow-hidden border-y border-border/50 py-10 select-none pointer-events-none bg-background/50 backdrop-blur-sm${personalized ? " philosophy-marquee" : ""}`}>
      {personalized && <span className="sr-only"><L>{manifestoItems.join(" \u2022 ")}</L></span>}
      <div className="absolute left-0 top-0 bottom-0 w-24 md:w-40 bg-linear-to-r from-background to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 md:w-40 bg-linear-to-l from-background to-transparent z-10 pointer-events-none" />
      <div className="flex w-full overflow-hidden marquee-track pointer-events-auto" aria-hidden={personalized || undefined}>
        {[0, 1].map(track => (
          <div key={track} className={`animate-scroll flex min-w-full shrink-0 items-center ${personalized ? "philosophy-marquee-group" : "justify-around gap-8 pr-8 xl:gap-16 xl:pr-16"} ${reverse ? "direction-reverse" : ""}`}
            style={personalized ? { animationDuration: `${loop.duration}s`, animationDirection: reverse ? "reverse" : "normal" } : undefined}>
            {personalized ? Array.from({ length: loop.copies }, (_, index) => (
              <div key={index} ref={track === 0 && index === 0 ? cycle : undefined}
                className="philosophy-marquee-cycle flex shrink-0 items-center gap-8 pr-8 xl:gap-16 xl:pr-16">
                <L>{items(`${track}-${index}`)}</L>
              </div>
            )) : items(String(track))}
          </div>
        ))}
      </div>
    </div>
  );
}
