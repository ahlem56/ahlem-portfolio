"use client";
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
    const study = project.caseStudy!;
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const reveal = { initial: reduced ? false as const : { opacity: 0, y: 12 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .05 }, transition: { duration: reduced ? 0 : .5 } };
    return <div className={styles.scroll} data-lenis-prevent="true" role="region" aria-label={`${project.title} case study`} tabIndex={0}>
        <article className={styles.article} data-case-study={project.slug}>
            <header className={styles.head}>
                <p className={styles.kicker}>{study.editorial?.label || "Featured project / 001"}</p>
                <h2>{study.editorial?.title || project.title}</h2><p className={styles.subtitle}>{study.subtitle}</p>
                <dl className={styles.metadata}>
                    <div><dt>Context</dt><dd>{project.company} · {project.year}</dd></div>
                    <div><dt>Role</dt><dd>{project.role}</dd></div>
                    <div><dt>Project type</dt><dd>{project.projectType}</dd></div>
                    <div><dt>Status</dt><dd>{project.status}</dd></div>
                    {study.editorial?.period && <div><dt>Internship period</dt><dd>{study.editorial.period}</dd></div>}
                </dl>
            </header>
            <Image className={styles.cover} src={project.image} alt={study.editorial?.coverAlt || "AI-Powered IT Audit Assistant — secure enterprise login interface"} width={study.gallery[0]?.width || 1358} height={study.gallery[0]?.height || 628} sizes="(max-width: 700px) 95vw, 1060px" priority />
            <nav className={styles.jumpLinks} aria-label="Case study chapters">{[["overview", "Overview"], ["interfaces", "Interfaces"], ["engineering", "Engineering"], ["validation", "Validation"]].map(([id, name]) => <button type="button" key={id} onClick={event => {
                const article = event.currentTarget.closest("article");
                article?.querySelector(`#project-${id}`)?.scrollIntoView({ block: "start", behavior: reduced ? "instant" : "smooth" });
            }}>{name}</button>)}</nav>
            <motion.section {...reveal} className={styles.chapter} id="project-overview">
                <h3><span>01 / Overview</span>{study.editorial?.overviewHeading || "Intelligence with accountability."}</h3>
                <div className={styles.prose}>{study.overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
                <div className={styles.challenge}><div><h4>{study.editorial?.challengeHeading || "The challenge"}</h4><p>{study.challenge}</p></div><div><h4>{study.editorial?.solutionHeading || "The solution"}</h4><p>{study.solution}</p></div></div>
            </motion.section>
            <motion.section {...reveal} className={styles.chapter} id="project-interfaces">
                <h3><span>02 / The application</span>{study.editorial?.galleryHeading || "From engagement to evidence."}</h3>
                {study.editorial?.galleryDescription && <p className={`${styles.intro} ${recruitment.galleryIntro}`}>{study.editorial.galleryDescription}</p>}
                <ProjectGallery images={study.gallery} />
                {study.editorial?.assetNote && <p className={recruitment.assetNote}>{study.editorial.assetNote}</p>}
            </motion.section>
            <motion.section {...reveal} className={styles.chapter}>
                <h3><span>03 / Capabilities</span>{study.editorial?.capabilitiesHeading || "One controlled audit workflow."}</h3>
                {study.mobility ? <ProjectMobilityDomains domains={study.mobility.domains} /> : study.perspectives ? <ProjectPerspectives perspectives={study.perspectives} /> : <ol className={styles.features}>{study.features.map((feature, index) => {
                    const Icon = featureIcons[feature.icon];
                    return <li key={feature.title}><Icon size={19} strokeWidth={1.4} aria-hidden="true" /><div><h4><span>{String(index + 1).padStart(2, "0")}</span>{feature.title}</h4><p>{feature.description}</p></div></li>;
                })}</ol>}
            </motion.section>
            <section className={styles.chapter} id="project-engineering">
                <h3><span>04 / Engineering</span>{study.editorial?.engineeringHeading || "Behind the interface."}</h3>
                {study.architecture && <details className={styles.technical} open><summary>System architecture<span>{study.editorial?.architectureSubtitle || "Six responsibilities. One connected system."}</span></summary><div className={styles.technicalBody}><ProjectArchitecture architecture={study.architecture} /></div></details>}
                {study.agents && <details className={styles.technical}><summary>Multi-agent architecture<span>Specialized processing, coordinated in context.</span></summary><div className={styles.technicalBody}><ProjectAgents agents={study.agents} /></div></details>}
                {study.rag && <details className={styles.technical}><summary>Retrieval-Augmented Generation<span>From authorized evidence to a sourced answer.</span></summary><div className={styles.technicalBody}><ProjectRag rag={study.rag} /></div></details>}
                {study.matching && <details className={styles.technical} open><summary>AI matching pipeline<span>From résumé to opportunity.</span></summary><div className={styles.technicalBody}><ProjectMatchingFlow matching={study.matching} /></div></details>}
                {study.skillDemo && <ProjectSkillDemo demo={study.skillDemo} />}
                {study.mobility && <ProjectMobilityEngineering mobility={study.mobility} />}
            </section>
            <motion.section {...reveal} className={styles.chapter}>
                <h3><span>05 / My contribution</span>{study.editorial?.contributionHeading || "Engineered from end to end."}</h3>
                <p className={styles.intro}>{study.editorial?.contributionIntro || "An individual final-year engineering project, developed under professional and academic supervision."}</p>
                {study.mobility ? <ProjectMobilityContribution items={study.contribution}/> : <ul className={styles.contribution}>{study.contribution.map(item => <li key={item}>{item}</li>)}</ul>}
            </motion.section>
            <section className={styles.chapter}>
                <h3><span>06 / Project technologies</span>{study.editorial?.technologiesHeading || "A connected engineering stack."}</h3>
                <div className={styles.technologyGroups}>{study.technologyGroups.map(group => <div key={group.name}><h4>{group.name}</h4><ul>{group.technologies.map(tech => study.mobility ? <ProjectTechnology key={tech.name} technology={tech} enhanced /> : <li key={tech.name}>{tech.icon && <Image src={tech.icon} alt="" width={18} height={18} unoptimized />}{tech.name}</li>)}</ul></div>)}</div>
            </section>
            <motion.section {...reveal} className={styles.chapter} id="project-validation">
                <h3><span>07 / Results & validation</span>{study.editorial?.resultsHeading || "Technical proof. Honest boundaries."}</h3>
                <dl className={`${styles.results}${study.results.length === 3 ? ` ${recruitment.scopeResults}` : ""}`}>{study.results.map(result => <div key={result.label}><dt>{result.label}</dt><dd>{result.value}</dd></div>)}</dl>
                <p className={styles.intro}>{study.validationContext}</p>
                <div className={styles.limitations}><h4>{study.editorial?.limitationsHeading || "Evaluation still to complete"}</h4><ul>{study.limitations.map(item => <li key={item}>{item}</li>)}</ul></div>
            </motion.section>
            <footer className={styles.footer}><span>{study.editorial?.footer || "Enterprise internship project — source code not publicly available."}</span><span>{project.company} / {project.year}</span></footer>
        </article>
    </div>;
}
