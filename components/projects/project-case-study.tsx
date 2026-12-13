"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import CaseStudyNav from "./case-study-nav";
import { useLanguage } from "@/providers/language-provider";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ShieldCheck, FileSpreadsheet, ListFilter, MessageSquareText, Workflow, UserCheck, ClipboardCheck, FileOutput, Fingerprint, ChartNoAxesCombined } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { ProjectItem } from "@/types/project";
import { ProjectGallery } from "./project-gallery";
import { ProjectArchitecture, ProjectAgents, ProjectRag } from "./project-architecture";
import { ProjectPerspectives, ProjectMatchingFlow, ProjectSkillDemo } from "./project-recruitment";
import recruitment from "./project-recruitment.module.css";
import { ProjectMobilityDomains, ProjectMobilityEngineering, ProjectMobilityContribution } from "./project-mobility";
import { ProjectTechnology } from "./project-technology";
import styles from "./project-case-study.module.css";

const featureIcons = { identity: ShieldCheck, ingestion: FileSpreadsheet, priority: ListFilter, chat: MessageSquareText, agents: Workflow, human: UserCheck, quality: ClipboardCheck, export: FileOutput, security: Fingerprint, management: ChartNoAxesCombined };
export function ProjectCaseStudyView({ project }: { project: ProjectItem }) {
    const root=useRef<HTMLDivElement>(null);
    const { language }=useLanguage();
    useEffect(()=>{let timer:ReturnType<typeof setTimeout>|undefined;try{const saved=JSON.parse(sessionStorage.getItem("locale-transition")||"null");if(saved?.project===project.slug){timer=setTimeout(()=>{root.current?.scrollTo({top:saved.projectScroll||0,behavior:"instant"});sessionStorage.removeItem("locale-transition");},150);}}catch{}return()=>clearTimeout(timer);},[language,project.slug]);
    const study = project.caseStudy!;
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const reveal = { initial: reduced ? false as const : { opacity: 0, y: 12 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .05 }, transition: { duration: reduced ? 0 : .5 } };
    return <LocalizedProps><div ref={root} className={styles.scroll} data-lenis-prevent="true" role="region" aria-label={`${project.title} case study`} tabIndex={0}>
        <article className={styles.article} data-case-study={project.slug}>
            <header className={styles.head}>
                <p className={styles.kicker}><L>{study.editorial?.label || "Featured project / 001"}</L></p>
                <h2><L>{study.editorial?.title || project.title}</L></h2><p className={styles.subtitle}><L>{study.subtitle}</L></p>
                <dl className={styles.metadata}>
                    <div><dt><L>Context</L></dt><dd><L>{project.company}</L> · <L>{project.year}</L></dd></div>
                    <div><dt><L>Role</L></dt><dd><L>{project.role}</L></dd></div>
                    <div><dt><L>Project type</L></dt><dd><L>{project.projectType}</L></dd></div>
                    <div><dt><L>Status</L></dt><dd><L>{project.status}</L></dd></div>
                    {study.editorial?.period && <div><dt><L>Internship period</L></dt><dd><L>{study.editorial.period}</L></dd></div>}
                </dl>
            </header>
            <CaseStudyNav/>
            <LocalizedProps><Image className={styles.cover} src={project.image} alt={study.editorial?.coverAlt || "AI-Powered IT Audit Assistant — secure enterprise login interface"} width={study.gallery[0]?.width || 1358} height={study.gallery[0]?.height || 628} sizes="(max-width: 700px) 95vw, 1060px" priority /></LocalizedProps>

            <motion.section {...reveal} className={styles.chapter} id="project-overview" tabIndex={-1}>
                <h3><span><L>01 / Overview</L></span><L>{study.editorial?.overviewHeading || "Intelligence with accountability."}</L></h3>
                <div className={styles.prose}>{study.overview.map(paragraph => <p key={paragraph}><L>{paragraph}</L></p>)}</div>
                <div className={styles.challenge}><div><h4><L>{study.editorial?.challengeHeading || "The challenge"}</L></h4><p><L>{study.challenge}</L></p></div><div><h4><L>{study.editorial?.solutionHeading || "The solution"}</L></h4><p><L>{study.solution}</L></p></div></div>
            </motion.section>
            <motion.section {...reveal} className={styles.chapter} id="project-interfaces" tabIndex={-1}>
                <h3><span><L>02 / The application</L></span><L>{study.editorial?.galleryHeading || "From engagement to evidence."}</L></h3>
                {study.editorial?.galleryDescription && <p className={`${styles.intro} ${recruitment.galleryIntro}`}><L>{study.editorial.galleryDescription}</L></p>}
                <ProjectGallery images={study.gallery} />
                {study.editorial?.assetNote && <p className={recruitment.assetNote}><L>{study.editorial.assetNote}</L></p>}
            </motion.section>
            <motion.section {...reveal} className={styles.chapter} id="project-capabilities" tabIndex={-1}>
                <h3><span><L>03 / Capabilities</L></span><L>{study.editorial?.capabilitiesHeading || "One controlled audit workflow."}</L></h3>
                {study.mobility ? <ProjectMobilityDomains domains={study.mobility.domains} /> : study.perspectives ? <ProjectPerspectives perspectives={study.perspectives} /> : <ol className={styles.features}>{study.features.map((feature, index) => {
                    const Icon = featureIcons[feature.icon];
                    return <li key={feature.title}><Icon size={19} strokeWidth={1.4} aria-hidden="true" /><div><h4><span><L>{String(index + 1).padStart(2, "0")}</L></span><L>{feature.title}</L></h4><p><L>{feature.description}</L></p></div></li>;
                })}</ol>}
            </motion.section>
            <section className={styles.chapter} id="project-engineering" tabIndex={-1}>
                <h3><span><L>04 / Engineering</L></span><L>{study.editorial?.engineeringHeading || "Behind the interface."}</L></h3>
                {study.architecture && <details className={styles.technical} open><summary><L>System architecture</L><span><L>{study.editorial?.architectureSubtitle || "Six responsibilities. One connected system."}</L></span></summary><div className={styles.technicalBody}><ProjectArchitecture architecture={study.architecture} /></div></details>}
                {study.agents && <details className={styles.technical}><summary><L>Multi-agent architecture</L><span><L>Specialized processing, coordinated in context.</L></span></summary><div className={styles.technicalBody}><ProjectAgents agents={study.agents} /></div></details>}
                {study.rag && <details className={styles.technical}><summary><L>Retrieval-Augmented Generation</L><span><L>From authorized evidence to a sourced answer.</L></span></summary><div className={styles.technicalBody}><ProjectRag rag={study.rag} /></div></details>}
                {study.matching && <details className={styles.technical} open><summary><L>AI matching pipeline</L><span><L>From résumé to opportunity.</L></span></summary><div className={styles.technicalBody}><ProjectMatchingFlow matching={study.matching} /></div></details>}
                {study.skillDemo && <ProjectSkillDemo demo={study.skillDemo} />}
                {study.mobility && <ProjectMobilityEngineering mobility={study.mobility} />}
            </section>
            <motion.section {...reveal} className={styles.chapter} id="project-contribution" tabIndex={-1}>
                <h3><span><L>05 / My contribution</L></span><L>{study.editorial?.contributionHeading || "Engineered from end to end."}</L></h3>
                <p className={styles.intro}><L>{study.editorial?.contributionIntro || "An individual final-year engineering project, developed under professional and academic supervision."}</L></p>
                {study.mobility ? <ProjectMobilityContribution items={study.contribution}/> : <ul className={styles.contribution}>{study.contribution.map(item => <li key={item}><L>{item}</L></li>)}</ul>}
            </motion.section>
            <section className={styles.chapter}>
                <h3><span><L>06 / Project technologies</L></span><L>{study.editorial?.technologiesHeading || "A connected engineering stack."}</L></h3>
                <div className={styles.technologyGroups}>{study.technologyGroups.map(group => <div key={group.name}><h4><L>{group.name}</L></h4><ul>{group.technologies.map(tech => study.mobility ? <ProjectTechnology key={tech.name} technology={tech} enhanced /> : <li key={tech.name}>{tech.icon && <LocalizedProps><Image src={tech.icon} alt="" width={18} height={18} unoptimized /></LocalizedProps>}<L>{tech.name}</L></li>)}</ul></div>)}</div>
            </section>
            <motion.section {...reveal} className={styles.chapter} id="project-validation" tabIndex={-1}>
                <h3><span><L>07 / Results & validation</L></span><L>{study.editorial?.resultsHeading || "Technical proof. Honest boundaries."}</L></h3>
                <dl className={`${styles.results}${study.results.length === 3 ? ` ${recruitment.scopeResults}` : ""}`}>{study.results.map(result => <div key={result.label}><dt><L>{result.label}</L></dt><dd><L>{result.value}</L></dd></div>)}</dl>
                <p className={styles.intro}><L>{study.validationContext}</L></p>
                <div className={styles.limitations}><h4><L>{study.editorial?.limitationsHeading || "Evaluation still to complete"}</L></h4><ul>{study.limitations.map(item => <li key={item}><L>{item}</L></li>)}</ul></div>
            </motion.section>
            <footer className={styles.footer}><span><L>{study.editorial?.footer || "Enterprise internship project — source code not publicly available."}</L></span><span><L>{project.company}</L> / <L>{project.year}</L></span></footer>
        </article>
    </div></LocalizedProps>;
}
