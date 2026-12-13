"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import CvDownload from "@/components/widgets/cv-download";

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import { ArrowUpRight, ArrowUp, Copy, Check, MapPin, Linkedin, Github } from "lucide-react";
import { useLanguage } from "@/providers/language-provider";
import { profile } from "@/contents/profile";
import { contactCopy } from "@/contents/contact";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useSectionNavigation } from "@/hooks/use-section-navigation";
import styles from "./contact.module.css";

const ease = [.22, 1, .36, 1] as const;
function Reveal({ children, reduced, delay = 0, className }: { children: ReactNode; reduced: boolean; delay?: number; className?: string }) {
    return <motion.div className={className} data-contact-reveal initial={reduced ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .12 }} transition={{ duration: reduced ? 0 : .65, delay: reduced ? 0 : delay, ease }}>{children}</motion.div>;
}
function MagneticEmail({ href, label, reduced }: { href: string; label: string; reduced: boolean }) {
    const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
    const x = useMotionValue(0), y = useMotionValue(0), arrowX = useMotionValue(0), arrowY = useMotionValue(0);
    const spring = { stiffness: 240, damping: 28, mass: .5 };
    const smoothX = useSpring(x, spring), smoothY = useSpring(y, spring), smoothArrowX = useSpring(arrowX, spring), smoothArrowY = useSpring(arrowY, spring);
    const enabled = finePointer && !reduced;
    function reset() { x.set(0); y.set(0); arrowX.set(0); arrowY.set(0); }
    useEffect(() => { if (!enabled) { x.set(0); y.set(0); arrowX.set(0); arrowY.set(0); } }, [enabled, x, y, arrowX, arrowY]);
    function move(event: PointerEvent<HTMLDivElement>) {
        if (!enabled || event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (event.clientX - box.x - box.width / 2) / (box.width / 2)));
        const dy = Math.max(-1, Math.min(1, (event.clientY - box.y - box.height / 2) / (box.height / 2)));
        x.set(dx * 14); y.set(dy * 14); arrowX.set(dx * 4); arrowY.set(dy * 4);
    }
    return <div className={styles.magneticZone} onPointerMove={move} onPointerLeave={reset} data-contact-magnetic-zone>
        <LocalizedProps><motion.a href={href} aria-label={label} className={styles.magnetic} data-contact-magnetic data-magnet-enabled={enabled} style={{ x: smoothX, y: smoothY }} whileHover={enabled ? { scale: 1.035 } : undefined} whileFocus={reduced ? undefined : { scale: 1.025 }} transition={spring}>
            <motion.span style={{ x: smoothArrowX, y: smoothArrowY }}><ArrowUpRight size={52} strokeWidth={1.25} aria-hidden="true"/></motion.span>
        </motion.a></LocalizedProps>
    </div>;
}
export default function Contact() {
    const { language } = useLanguage();
    const copy = contactCopy[language];
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const navigate = useSectionNavigation();
    const section = useRef<HTMLElement>(null), visible = useInView(section, { amount: .08 });
    const [copyState, setCopyState] = useState<"idle" | "copying" | "copied" | "error">("idle");
    const timer = useRef<number | null>(null), mounted = useRef(true), pending = useRef(false);
    const emailHref = `mailto:${profile.email}?subject=${encodeURIComponent(`${copy.subject} — ${profile.name}`)}`;
    useEffect(() => { mounted.current = true; return () => { mounted.current = false; if (timer.current !== null) window.clearTimeout(timer.current); }; }, []);
    async function copyEmail() {
        if (pending.current) return;
        pending.current = true; setCopyState("copying");
        if (timer.current !== null) window.clearTimeout(timer.current);
        try {
            if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
            await navigator.clipboard.writeText(profile.email);
            if (mounted.current) setCopyState("copied");
        } catch {
            if (mounted.current) setCopyState("error");
        } finally {
            pending.current = false;
            if (mounted.current) timer.current = window.setTimeout(() => setCopyState("idle"), 2600);
        }
    }
    const message = copyState === "copied" ? copy.copied : copyState === "copying" ? copy.copying : copyState === "error" ? copy.copyError : "";
    return <section ref={section} className={styles.section} data-contact-section data-running={visible && !reduced} aria-labelledby="contact-headline">
        <div className={styles.inner}>
            <Reveal reduced={reduced} className={styles.header}><p className={styles.identifier}>[005] <span aria-hidden="true">—</span> <L>{copy.label}</L></p><p className={styles.availability}><span aria-hidden="true"/><L>{copy.availability}</L></p></Reveal>
            <LocalizedProps><h2 id="contact-headline" className={styles.headline} aria-label={copy.headline.join(" ")}>
                {copy.headline.map((line, index) => <motion.span key={line} className={styles.lineMask} aria-hidden="true" initial={reduced ? "visible" : "hidden"} whileInView="visible" viewport={{ once: true, amount: .1 }}><motion.span data-contact-headline-line className={index === 2 ? `${styles.serif} font-serif` : undefined} variants={{ hidden: { y: "105%", opacity: .5 }, visible: { y: 0, opacity: 1, transition: { duration: reduced ? 0 : .85, delay: reduced ? 0 : .06 * index, ease } } }}><L>{line}</L></motion.span></motion.span>)}
            </h2></LocalizedProps>
            <Reveal reduced={reduced} delay={.1}><p className={styles.description}><L>{copy.description}</L></p></Reveal>
            <Reveal reduced={reduced} className={styles.contactArea}>
                <div className={styles.invitation}><p className={styles.eyebrow}><L>{copy.prompt}</L></p><h3><L>{copy.invitation}</L></h3><a href={emailHref} className={styles.emailAction}><L>{copy.emailAction}</L><ArrowUpRight size={19} strokeWidth={1.4} aria-hidden="true"/></a></div>
                <MagneticEmail href={emailHref} label={`${copy.emailAction}: ${profile.email}`} reduced={reduced}/>
            </Reveal>
            <Reveal reduced={reduced} delay={.05} className={styles.emailBlock}>
                <div className={styles.emailRow}><a href={emailHref}><L>{profile.email}</L></a><LocalizedProps><button type="button" className={styles.copyButton} aria-label={copy.copyLabel} onClick={copyEmail} disabled={copyState === "copying"} data-contact-copy>{copyState === "copied" ? <Check size={19} strokeWidth={1.5} aria-hidden="true"/> : <Copy size={18} strokeWidth={1.5} aria-hidden="true"/>}</button></LocalizedProps></div>
                <p className={styles.copyStatus} role="status" aria-live="polite" data-copy-state={copyState}><L>{message}</L></p>
            </Reveal>
            <LocalizedProps><div className={styles.professionalLinks} aria-label={copy.label}>
                <Reveal reduced={reduced}><a href={profile.linkedin} target="_blank" rel="noopener noreferrer" data-contact-link="linkedin"><Linkedin size={20} strokeWidth={1.4} aria-hidden="true"/><span><L>LinkedIn</L></span><ArrowUpRight className={styles.linkArrow} size={18} aria-hidden="true"/></a></Reveal>
                <Reveal reduced={reduced} delay={.04}><a href={profile.github} target="_blank" rel="noopener noreferrer" data-contact-link="github"><Github size={20} strokeWidth={1.4} aria-hidden="true"/><span><L>GitHub</L></span><ArrowUpRight className={styles.linkArrow} size={18} aria-hidden="true"/></a></Reveal>
                <Reveal reduced={reduced} delay={.08}><CvDownload side="top" /></Reveal>
                <Reveal reduced={reduced} delay={.12}><div className={styles.location}><MapPin size={20} strokeWidth={1.4} aria-hidden="true"/><span><L>{copy.location.replace("{country}", profile.country[language])}</L></span></div></Reveal>
            </div></LocalizedProps>
            <Reveal reduced={reduced}><footer className={styles.footer}>
                <div><p><L>{profile.name.toUpperCase()}</L> © 2026</p><span><L>{profile.title}</L></span><a className={styles.license} href="/template-license.txt" target="_blank" rel="noopener noreferrer"><L>{copy.license}</L></a></div>
                <a href="#home" onClick={event => navigate(event, "home")} className={styles.backToTop} data-contact-top><L>{copy.top}</L><ArrowUp size={17} strokeWidth={1.4} aria-hidden="true"/></a>
            </footer></Reveal>
        </div>
    </section>;
}
