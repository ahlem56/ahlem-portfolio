"use client";
import { useState } from "react";
import { Car, Package, Radio, ShieldCheck, Linkedin, ExternalLink, BrainCircuit, Layers3, Network } from "lucide-react";
import type { ProjectCaseStudy } from "@/types/project";
import { ProjectMobilityEngines } from "./project-mobility-engines";
import { ProjectMobilityJourney } from "./project-mobility-journey";
import styles from "./project-mobility.module.css";

type Mobility = NonNullable<ProjectCaseStudy["mobility"]>;
const icons = [Car, Package, Radio, ShieldCheck];
export function ProjectMobilityDomains({ domains }: Pick<Mobility, "domains">) {
    const [selected, select] = useState(0);
    const domain = domains[selected];
    return <div className={styles.widget} data-mobility-domains><div className={styles.domainButtons} role="group" aria-label="Functionality domains">{domains.map((item, index) => { const Icon = icons[index]; return <button type="button" key={item.name} aria-pressed={selected === index} onClick={() => select(index)}><Icon size={20} aria-hidden/><span>{item.name}</span></button>; })}</div><div className={styles.panel} aria-live="polite"><h4>{domain.title}</h4><p>{domain.description}</p><ul>{domain.features.map(feature => <li key={feature}>{feature}</li>)}</ul></div></div>;
}
export function ProjectMobilityEngineering({ mobility }: { mobility: Mobility }) {
 return <div className={styles.widget} data-mobility-engineering><ProjectMobilityEngines engines={mobility.engines}/><ProjectMobilityJourney/><a className={styles.publication} href={mobility.publication} target="_blank" rel="noopener noreferrer"><Linkedin size={17} aria-hidden/>View project publication<ExternalLink size={14} aria-hidden/></a></div>;
}
export function ProjectMobilityContribution({ items }: { items: string[] }) {
    const labels = ["Connected application workflows", "Applied AI experience", "Full-stack engineering"], marks = [Layers3, BrainCircuit, Network];
    return <div className={styles.personalContribution} data-mobility-contribution><h4>My engineering contribution.</h4><p>AI & Software Engineer within the five-person development team. My project experience connects intelligent capabilities with practical mobility and logistics workflows.</p><p className={styles.contributionContext}>The integrated engineering scope is outlined below; these capabilities are presented as collaborative work.</p><dl>{items.slice(0,3).map((text, index) => { const Icon = marks[index]; return <div key={text}><Icon size={21} strokeWidth={1.4} aria-hidden/><dt>{labels[index]}</dt><dd>{text}</dd></div>; })}</dl><details><summary>Team & supervision</summary><p>{items[3]}</p></details></div>;
}
