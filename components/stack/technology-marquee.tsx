"use client";

import { L } from "@/components/ui/localized";


import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import type { ToolkitCategory } from "@/types/toolkit";
import { TechnologyCard } from "./technology-card";
import { useToolkitReducedMotion } from "./use-toolkit-reduced-motion";
import styles from "@/components/sections/stack.module.css";

export function TechnologyMarquee({ category, index, paused }: { category: ToolkitCategory; index: number; paused: boolean }) {
    const viewport = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null), cycle = useRef<HTMLDivElement>(null);
    const dimensions = useRef({ period: 1, width: 1, duration: 1 });
    const inspecting = useRef(false);
    const [layout, setLayout] = useState({ copies: 2, width: 1000, duration: 30 });
    const [visible, setVisible] = useState(false), [hovered, setHovered] = useState(false), [focused, setFocused] = useState(false);
    const [active, setActive] = useState<Set<string>>(new Set());
    const reduced = useToolkitReducedMotion();
    const stopped = paused || hovered || focused || active.size > 0 || !visible || !!reduced;
    const enterInspection = useCallback(() => {
        if (!track.current || !viewport.current || inspecting.current || reduced) return;
        const transform = new DOMMatrixReadOnly(getComputedStyle(track.current).transform);
        track.current.getAnimations()[0]?.pause();
        const offset = ((-transform.m41 % dimensions.current.period) + dimensions.current.period) % dimensions.current.period;
        inspecting.current = true;
        viewport.current.dataset.inspecting = "true";
        viewport.current.scrollLeft = offset;
    }, [reduced]);
    useEffect(() => {
        const element = viewport.current, firstCycle = cycle.current;
        if (!element || !firstCycle) return;
        const measure = () => {
            const period = firstCycle.getBoundingClientRect().width;
            if (!period) return;
            const maxCard = Math.max(...Array.from(firstCycle.children).map(card => card.getBoundingClientRect().width));
            const copies = Math.max(1, Math.ceil((element.clientWidth + maxCard) / period));
            const width = period * copies;
            dimensions.current = { period, width, duration: width / category.speed };
            setLayout(old => old.copies === copies && Math.abs(old.width - width) < .5 ? old : { copies, width, duration: width / category.speed });
        };
        const resize = new ResizeObserver(measure);
        resize.observe(element); resize.observe(firstCycle);
        const intersection = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .05 });
        intersection.observe(element);
        return () => { resize.disconnect(); intersection.disconnect(); };
    }, [category.speed]);
    useEffect(() => {
        if (paused || focused) enterInspection();
        if (inspecting.current && !paused && !focused && active.size === 0 && viewport.current && track.current) {
            const offset = viewport.current.scrollLeft % dimensions.current.width;
            const phase = offset / dimensions.current.width;
            const animation = track.current.getAnimations()[0];
            if (animation) animation.currentTime = (category.direction === "right" ? 1 - phase : phase) * dimensions.current.duration * 1000;
            viewport.current.scrollLeft = 0;
            delete viewport.current.dataset.inspecting;
            inspecting.current = false;
        }
        const animation = track.current?.getAnimations()[0];
        if (animation) { if (stopped) animation.pause(); else animation.play(); }
    }, [paused, focused, active, stopped, enterInspection, category.direction, layout]);
    const onActive = useCallback((id: string, isActive: boolean) => {
        setActive(previous => { const next = new Set(previous); if (isActive) next.add(id); else next.delete(id); return next; });
    }, []);
    return <motion.div className={styles.row} data-toolkit-row={category.id}
        initial={reduced ? false : { opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: .1 }} transition={{ duration: .55, delay: index * .055 }}>
        <h3 id={`toolkit-${category.id}`} className={styles.category}><span>0<L>{index + 1}</L></span><L>{category.name}</L></h3>
        <div ref={viewport} className={styles.viewport} aria-labelledby={`toolkit-${category.id}`} data-lenis-prevent
            onPointerEnter={event => { if (event.pointerType !== "touch") setHovered(true); }} onPointerLeave={() => setHovered(false)}
            onPointerDown={event => { if (event.pointerType === "touch") enterInspection(); }}
            onFocusCapture={event => {
                enterInspection(); setFocused(true);
                const target = event.target as HTMLElement;
                requestAnimationFrame(() => target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" }));
            }}
            onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
            <div ref={track} className={styles.track} data-direction={category.direction} data-paused={stopped}
                style={{ "--toolkit-duration": `${layout.duration}s`, animationDirection: category.direction === "right" ? "reverse" : "normal" } as CSSProperties}>
                {[0, 1].map(group => <div className={styles.group} key={group} aria-hidden={group === 1 ? true : undefined}>
                    {Array.from({ length: layout.copies }, (_, copy) => <div className={styles.cycle} ref={group === 0 && copy === 0 ? cycle : undefined}
                        key={copy} aria-hidden={copy > 0 ? true : undefined} data-canonical={group === 0 && copy === 0 ? "true" : undefined}>
                        {category.technologies.map(technology => <TechnologyCard key={technology.id} technology={technology} duplicate={group > 0 || copy > 0} onActive={onActive} />)}
                    </div>)}
                </div>)}
            </div>
        </div>
    </motion.div>;
}
