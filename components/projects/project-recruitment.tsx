"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { UserRound, BriefcaseBusiness, ShieldCheck, Files, FileSearch, Boxes, Trees, ListChecks, GraduationCap, UsersRound } from "lucide-react";
import type { MatchingFlow, ProjectCaseStudy, ProjectPerspective } from "@/types/project";
import { DiagramFlow } from "./diagram-flow";
import { TechnologyMarks } from "./architecture-marks";
import { useMediaQuery } from "@/hooks/use-media-query";
import architecture from "./project-architecture.module.css";
import styles from "./project-recruitment.module.css";

export function ProjectPerspectives({ perspectives }: { perspectives: ProjectPerspective[] }) {
    const [selected, setSelected] = useState(0);
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const icons = [UserRound, BriefcaseBusiness, ShieldCheck];
    const current = perspectives[selected];
    return <div data-project-perspectives>
        <LocalizedProps><div className={styles.roleButtons} aria-label="Explore user perspectives">{perspectives.map((perspective, index) => {
            const Icon = icons[index] || UserRound;
            return <button type="button" key={perspective.name} aria-pressed={selected === index} onClick={() => setSelected(index)}><Icon size={21} strokeWidth={1.4} /><span><small>0<L>{index + 1}</L></small><L>{perspective.name}</L></span></button>;
        })}</div></LocalizedProps>
        <div className={styles.rolePanel} aria-live="polite"><AnimatePresence initial={false} mode="wait"><motion.div key={current.name} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: reduced ? 1 : 0 }} transition={{ duration: reduced ? 0 : .14 }}>
            <h4><L>{current.title}</L></h4><p><L>{current.description}</L></p><ul>{current.features.map(feature => <li key={feature}><L>{feature}</L></li>)}</ul>
        </motion.div></AnimatePresence></div>
        <p className={styles.note}><L>Matching informs the conversation. Employers retain responsibility for candidate review and final hiring decisions.</L></p>
    </div>;
}

const matchingIcons = { input: Files, analysis: FileSearch, semantic: Boxes, score: Trees, gaps: ListChecks, recommendations: GraduationCap, outputs: UsersRound };
const accents: Record<string, string> = { input: "#b8c4d0", analysis: "#98bfb5", semantic: "#a5b4d1", score: "#b4c99d", gaps: "#b4b1ce", recommendations: "#c8b68e", outputs: "#a6c2b6" };
export function ProjectMatchingFlow({ matching }: { matching: MatchingFlow }) {
    const [selected, setSelected] = useState("semantic"), [hover, setHover] = useState<string | null>(null);
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const active = matching.stages.find(stage => stage.id === (hover || selected)) || matching.stages[0];
    return <div data-project-matching className={styles.matching} style={{ "--flow-accent": accents[hover || selected] } as CSSProperties}>
        <p className={styles.note}><L>Explore the responsibilities behind the match.</L></p>
        <DiagramFlow edges={matching.connections} emphasis={hover || selected} className={styles.matchingNodes} kind="matching">
            {matching.stages.map((stage, index) => {
                const Icon = matchingIcons[stage.id as keyof typeof matchingIcons] || Files;
                const emphasis = hover || selected;
                const related = matching.connections.some(edge => edge.from === emphasis && edge.to === stage.id || edge.to === emphasis && edge.from === stage.id);
                return <button type="button" key={stage.id} className={architecture.node} data-flow-node={stage.id} data-matching-stage={stage.id}
                    data-relationship={stage.id === selected ? "selected" : stage.id === hover ? "preview" : related ? "related" : "quiet"} aria-pressed={stage.id === selected}
                    style={{ "--accent": accents[stage.id], "--order": index } as CSSProperties}
                    onClick={() => setSelected(stage.id)} onFocus={() => { setHover(null); setSelected(stage.id); }} onPointerEnter={() => setHover(stage.id)} onPointerLeave={() => setHover(null)}>
                    <span className={styles.stepNumber}><L>{String(index + 1).padStart(2, "0")}</L><L> / Processing responsibility</L></span>
                    <span className={architecture.nodeHead}><Icon size={22} strokeWidth={1.4} /><span><L>{stage.label}</L></span></span>
                    <TechnologyMarks names={stage.technologies} className={architecture.marks} />
                </button>;
            })}
        </DiagramFlow>
        <div className={architecture.explanation} aria-live="polite"><AnimatePresence initial={false} mode="wait"><motion.div key={active.id} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: reduced ? 1 : 0 }} transition={{ duration: reduced ? 0 : .12 }}><strong><L>{active.label}</L></strong><p><L>{active.description}</L></p></motion.div></AnimatePresence></div>
        <p className={styles.note}><L>{matching.note}</L></p>
    </div>;
}

export function ProjectSkillDemo({ demo }: { demo: NonNullable<ProjectCaseStudy["skillDemo"]> }) {
    const [skills, setSkills] = useState(demo.candidateSkills);
    const matched = demo.requiredSkills.filter(skill => skills.includes(skill)), missing = demo.requiredSkills.filter(skill => !skills.includes(skill));
    return <details className={styles.demo} data-skill-demo>
        <summary><L>Explore a skill-gap example</L><span><L>Illustrative matching demonstration — synthetic data.</L></span></summary>
        <div className={styles.demoBody}><p><L>{demo.candidate}</L><br /><L>{demo.role}</L></p>
            <p><L>Required skills: </L><L>{demo.requiredSkills.join(" · ")}</L></p>
            <LocalizedProps><div className={styles.skillButtons} aria-label="Demonstration candidate skills">{demo.options.map(skill => <button type="button" key={skill} aria-pressed={skills.includes(skill)} onClick={() => setSkills(previous => previous.includes(skill) ? previous.filter(item => item !== skill) : [...previous, skill])}><L>{skill}</L></button>)}</div></LocalizedProps>
            <div className={styles.skillOutput} aria-live="polite"><p><strong><L>Matching skills</L></strong><L>{matched.join(" · ") || "None selected"}</L></p><p><strong><L>Missing skills</L></strong><L>{missing.join(" · ") || "No gaps in this illustrative list"}</L></p>
                <p><strong><L>Example learning suggestion</L></strong><L>{missing.length ? `Explore introductory learning resources for ${missing.join(" and ")}.` : "Explore advanced practice in the required skills."}</L></p></div>
            <small><L>This is a direct comparison of fictional skill lists, not the original trained AI model. No matching percentage is generated.</L></small>
        </div>
    </details>;
}
