"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { toolkit } from "@/contents/toolkit";
import { TechnologyMarquee } from "@/components/stack/technology-marquee";
import { useToolkitReducedMotion } from "@/components/stack/use-toolkit-reduced-motion";
import styles from "./stack.module.css";

export default function Stack() {
    const [paused, setPaused] = useState(false);
    const reduced = useToolkitReducedMotion();
    const reveal = { initial: reduced ? false as const : { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .2 }, transition: { duration: .7 } };
    return <section className={styles.section} aria-labelledby="toolkit-title">
        <div className={styles.inner}>
            <header className={styles.header}>
                <motion.div {...reveal} className={styles.index}><span>[002]</span><h2 id="toolkit-title">STACK</h2></motion.div>
            </header>
            <div className={styles.controls}><span>Explore the toolkit</span>
                {reduced ? <span>Scroll each row to explore</span> : <button type="button" aria-pressed={paused} onClick={() => setPaused(value => !value)}>
                    {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}{paused ? "Resume motion" : "Pause motion"}
                </button>}
            </div>
            <div className={styles.rows}>{toolkit.map((category, index) => <TechnologyMarquee key={category.id} category={category} index={index} paused={paused} />)}</div>
            <p className={styles.note}>A considered toolkit, shaped by projects and continuous learning.<span>Hover, focus or tap a technology for context.</span></p>
        </div>
    </section>;
}
