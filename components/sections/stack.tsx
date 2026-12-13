"use client";

import { L } from "@/components/ui/localized";


import { useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "@/providers/language-provider";
import { localizeTree } from "@/lib/localize";
import { toolkit } from "@/contents/toolkit";
import { TechnologyMarquee } from "@/components/stack/technology-marquee";
import { useToolkitReducedMotion } from "@/components/stack/use-toolkit-reduced-motion";
import styles from "./stack.module.css";

export default function Stack() {
    const { t } = useLanguage();
    const localizedToolkit = localizeTree(toolkit,t);
    const [paused, setPaused] = useState(false);
    const reduced = useToolkitReducedMotion();
    const reveal = { initial: reduced ? false as const : { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .2 }, transition: { duration: .7 } };
    return <section className={styles.section} aria-labelledby="toolkit-title">
        <div className={styles.inner}>
            <header className={styles.header}>
                <motion.div {...reveal} className={styles.index}><span>[002]</span><h2 id="toolkit-title"><L>STACK</L></h2></motion.div>
            </header>
            <div className={styles.controls}><span><L>Explore the toolkit</L></span>
                {reduced ? <span><L>Scroll each row to explore</L></span> : <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
                    {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}<L>{paused ? "Resume motion" : "Pause motion"}</L>
                </button>}
            </div>
            <div className={styles.rows}>{localizedToolkit.map((category, index) => <TechnologyMarquee key={category.id} category={category} index={index} paused={paused} />)}</div>
            <p className={styles.note}><L>A considered toolkit, shaped by projects and continuous learning.</L><span><L>Hover, focus or tap a technology for context.</L></span></p>
        </div>
    </section>;
}
