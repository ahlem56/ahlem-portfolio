"use client";

import { L, LocalizedProps } from "@/components/ui/localized";



import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { motion, useScroll, useSpring, useTransform, useInView } from "framer-motion";
import { GraduationCap, Atom, Sigma, GitBranch, Workflow, Layers3, Code2, Database, BrainCircuit, ScanText, BookOpen, Cloud, Sparkles, University, ArrowDown, ArrowUpRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { BlurReveal } from "@/components/effects/blur-reveal";
import { useLanguage } from "@/providers/language-provider";
import type { RoadmapItem } from "@/types/roadmap";
import { journeyCopy, learningGroups } from "@/contents/journey";
import { ProjectTechnologyIcon } from "@/components/projects/project-technology";
import { useMediaQuery } from "@/hooks/use-media-query";
import styles from "./roadmap.module.css";

export default function Roadmap() {
    const containerRef = useRef<HTMLDivElement>(null), timelineRef = useRef<HTMLDivElement>(null);
    const { content, language } = useLanguage();
    const copy = journeyCopy[language];
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const roadmapItems: RoadmapItem[] = content.roadmap || [];

    const { scrollYProgress } = useScroll({
        target: timelineRef,
        offset: ["start center", "end center"]
    });

    const scaleY = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    const yBackground = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);

    return (
        <section ref={containerRef} data-my-journey className={cn(styles.section, "relative container-void overflow-hidden py-32 xl:py-48 border-t border-border/50")}>
            <svg className={styles.logoFilter} aria-hidden="true" focusable="false"><defs><filter id="journey-wordmark-contrast" colorInterpolationFilters="sRGB">
                {/* Lighten dark lettering only; retain colored artwork and transparent backgrounds. */}
                <feColorMatrix in="SourceGraphic" result="lightLettering" type="matrix" values="0 0 0 0 .94 0 0 0 0 .95 0 0 0 0 .91 -1 -1 -1 0 1"/>
                <feComposite in="lightLettering" in2="SourceGraphic" operator="in" result="maskedLettering"/>
                <feBlend in="SourceGraphic" in2="maskedLettering" mode="screen"/>
            </filter></defs></svg>
            <div className="absolute top-1/4 left-0 w-full max-w-lg h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -translate-x-1/2" />
            <div className="absolute bottom-1/4 right-0 w-full max-w-lg h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none translate-x-1/2" />

            <motion.div
                style={{ y: reduced ? 0 : yBackground }}
                className="absolute top-0 left-0 right-0 bottom-0 pointer-events-none flex items-center justify-center opacity-[0.02] z-0 overflow-hidden"
            >
                <div className="text-[20vw] font-black tracking-tighter uppercase whitespace-nowrap">
                    <L>{copy.title}</L>
                </div>
            </motion.div>

            <div className="container mx-auto px-container max-w-6xl relative z-10">

                <div className="flex flex-col md:items-center mb-24 md:mb-40 gap-4 text-center">
                    <JourneyReveal reduced={reduced}>
                        <span className="title-counter">
                            [004]
                        </span>
                    </JourneyReveal>

                    <JourneyReveal reduced={reduced}>
                        <h2 className="title">
                            <L>{copy.title}</L>
                        </h2>
                    </JourneyReveal>
                </div>

                <div ref={timelineRef} className="relative" data-journey-timeline>
                    <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-px bg-border/40 -translate-x-1/2" />

                    <motion.div
                        data-timeline-progress style={{ scaleY: reduced ? 1 : scaleY, originY: 0 }}
                        className="absolute left-6 md:left-1/2 top-0 bottom-0 w-[2px] bg-linear-to-b from-primary via-primary to-transparent -translate-x-1/2 z-10"
                    />

                    <div className="flex flex-col w-full gap-8 md:gap-24 relative z-20">
                        {roadmapItems.map((item: RoadmapItem, index: number) => (
                            <TimelineNode
                                key={item.id}
                                item={item}
                                isEven={index % 2 === 0}
                                reduced={reduced}
                                achievementLabel={copy.achievement}
                            />
                        ))}
                    </div>
                    <div className={styles.ending}><ArrowDown size={18} strokeWidth={1.3} aria-hidden/><p><L>{copy.ending}</L></p></div>
                </div>
                <div className={styles.learning} data-journey-learning>
                    <JourneyReveal reduced={reduced}><p className={styles.eyebrow}><L>{copy.learningLabel}</L></p><h3><L>{copy.learningHeading}</L></h3></JourneyReveal>
                    <div className={styles.issuers}>{learningGroups.map(group => <JourneyReveal reduced={reduced} key={group.id}><article className={styles.issuer} data-learning-issuer={group.id}><header><LocalizedProps><Image src={group.logo} alt={`${group.issuer} logo`} width={42} height={32} unoptimized/></LocalizedProps><div><h4><L>{group.issuer}</L></h4><p><L>{group.id === "nvidia" ? copy.training : group.id === "aws" ? copy.foundation : copy.coursework}</L></p></div></header><ul>{group.qualifications.map(({title,url}) => <li key={title}><Check size={13} strokeWidth={1.4} aria-hidden/><a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${title} — ${language === "fr" ? "Vérifier la certification (nouvel onglet)" : "View credential (opens a new tab)"}`}><span>{title}</span><ArrowUpRight size={13} aria-hidden/></a><small>{copy.completed}</small></li>)}</ul></article></JourneyReveal>)}</div>
                    <JourneyReveal reduced={reduced}><article className={styles.preparation} data-learning-in-progress><LocalizedProps><Image src="/stack/toolkit/aws.svg" alt="AWS logo" width={38} height={28} unoptimized/></LocalizedProps><div><p><L>{copy.currentLabel}</L></p><h4><L>AWS Certified Machine Learning Engineer – Associate</L></h4><span><L>{copy.preparation}</L></span></div></article></JourneyReveal>
                </div>
            </div>
        </section>
    );
}

function JourneyReveal({ children, reduced }: { children: ReactNode; reduced: boolean }) {
    return <div data-journey-reveal>{reduced ? children : <BlurReveal>{children}</BlurReveal>}</div>;
}
const competencyIcons: Record<string, typeof Atom> = { Science: Atom, Mathematics: Sigma, Physics: Atom, Logic: GitBranch, Algorithms: Workflow, "Problem Solving": GitBranch, "Software Engineering": Code2, "Object-Oriented Programming": Code2, Databases: Database, "Software Architecture": Layers3, "Machine Learning": BrainCircuit, NLP: ScanText, RAG: Database, "Generative AI": Sparkles, "Cloud Computing": Cloud, "Continuous Learning": BookOpen };
function MilestoneHeader({ item, mirrored }: { item: RoadmapItem; mirrored: boolean }) {
    return <div className={cn(styles.yearHeader, mirrored && styles.mirrored)} data-milestone-header>
        <h3 className={cn(styles.year, item.year.length > 5 && styles.yearRange, "text-4xl md:text-5xl lg:text-6xl tracking-tighter font-serif italic font-semibold text-foreground uppercase group-hover:text-primary transition-colors duration-500")}><L>{item.year}</L></h3>
        {item.logo && <span className={styles.logoSurface}><LocalizedProps><Image src={item.logo} alt={`${item.organization} logo`} width={120} height={48} unoptimized/></LocalizedProps></span>}
    </div>;
}
const TimelineNode = ({ item, isEven, reduced, achievementLabel }: { item: RoadmapItem; isEven: boolean; reduced: boolean; achievementLabel: string }) => {
    const ref = useRef<HTMLDivElement>(null), visible = useInView(ref, { amount: .25 });
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "center center"] });
    const dotColor = useTransform(scrollYProgress, [0, 1], ["#535d48", "#b7caa1"]);
    return (
        <div ref={ref} data-journey-milestone={item.id} data-current={Boolean(item.availability)} data-visible={visible} className={cn("relative flex items-center justify-between w-full", isEven ? "flex-row" : "flex-row-reverse")}>

            <div className="w-[calc(50%-3rem)] hidden md:block" />

            <div className="absolute left-6 md:left-1/2 -translate-x-1/2 w-8 h-8 md:w-10 md:h-10 rounded-full border border-border/50 bg-background z-20 flex items-center justify-center shadow-lg group-hover:border-primary/50 transition-colors duration-500">
                <motion.div data-timeline-checkpoint style={{ backgroundColor: reduced ? "#b7caa1" : dotColor }} className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full bg-primary" />
            </div>

            <div
                className={cn(
                    "w-full md:w-[calc(50%-3rem)] pl-16 md:pl-0 relative group",
                )}
            >
                <JourneyReveal reduced={reduced}>
                    <div data-journey-card data-card-side={isEven ? "right" : "left"} className={cn(
                        styles.card, item.emphasis && styles.aiShift, item.availability && styles.current,
                        "relative p-8 md:p-10 border border-border/50 bg-secondary/5 backdrop-blur-md overflow-hidden transition-all duration-700 ease-out",
                        "hover:bg-secondary/20 hover:border-border",
                        isEven ? "md:text-right" : "md:text-left"
                    )}>

                        <span className={cn(
                            "text-[9px] font-mono tracking-widest text-muted-foreground uppercase flex mb-3 relative z-10",
                            isEven ? "md:justify-end" : "md:justify-start"
                        )}>
                            <L>{item.label}</L>
                        </span>

                        <div className={cn(styles.cardContent, "relative z-10")}>
                            <MilestoneHeader item={item} mirrored={isEven}/>

                            <h4 className={styles.milestoneHeading}><L>{item.heading}</L></h4>
                            <div className={styles.information}>
                            <div className={styles.organization}>{!item.logo && !item.availability && <span className={styles.institutionIcon}>{item.id === "01" ? <GraduationCap size={21} aria-hidden/> : <University size={21} aria-hidden/>}</span>}<p><strong><L>{item.organization.split(" — ")[0]}</L></strong>{item.organization.includes(" — ") && <span> — <L>{item.organization.split(" — ").slice(1).join(" — ")}</L></span>}</p></div>
                            {item.qualification && <p className={styles.qualification}><L>{item.qualification}</L></p>}
                            {item.period && <p className={styles.period}><L>{item.period}</L></p>}
                            {item.distinction && <p className={styles.distinction}><L>{item.distinction}</L></p>}
                            <p className={styles.description}>
                                <L>{item.description}</L>
                            </p>

                            <div className={cn(styles.tags, "flex flex-wrap gap-2")}>
                                {item.stack.map(tag => { const Icon = competencyIcons[tag.key] || Layers3; return (
                                    <span
                                        key={tag.key}
                                        className={cn(styles.tag, "text-xs uppercase tracking-wider font-medium px-3 py-1 rounded-full border border-border/40 bg-background/50")}
                                    >
                                        {tag.technology ? <ProjectTechnologyIcon name={tag.key} icon={tag.icon} size={15}/> : <Icon size={14} strokeWidth={1.4} aria-hidden/>}<L>{tag.name}</L>
                                    </span>
                                ); })}
                            </div>
                            {item.achievement && <div className={styles.achievement} data-academic-achievement><p className={styles.eyebrow}><L>{achievementLabel}</L></p><div className={styles.achievementBody}><GraduationCap size={23} strokeWidth={1.4} aria-hidden/><div><h5><L>{item.achievement.qualification}</L></h5><p><L>{item.achievement.specialization}</L> · <L>{item.achievement.institution}</L></p><strong className={styles.honors}><L>{item.achievement.distinction}</L></strong></div></div></div>}
                            {item.availability && <p className={styles.availability}><span aria-hidden/><L>{item.availability}</L></p>}
                            </div>
                        </div>

                        <div className={cn(
                            "absolute top-1/2 -translate-y-1/2 text-[10rem] font-black italic text-foreground/3 select-none pointer-events-none transition-all duration-700",
                            isEven ? "-left-12" : "-right-12 text-right"
                        )}>
                            <L>{/^\d{4}/.test(item.year) ? item.year.slice(0,4) : item.year}</L>
                        </div>

                    </div>
                </JourneyReveal>
            </div>
        </div>
    )
}
