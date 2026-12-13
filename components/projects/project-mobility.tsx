"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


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
    return <div className={styles.widget} data-mobility-domains><LocalizedProps><div className={styles.domainButtons} role="group" aria-label="Functionality domains">{domains.map((item, index) => { const Icon = icons[index]; return <button type="button" key={item.name} aria-pressed={selected === index} onClick={() => select(index)}><Icon size={20} aria-hidden/><span><L>{item.name}</L></span></button>; })}</div></LocalizedProps><div className={styles.panel} aria-live="polite"><h4><L>{domain.title}</L></h4><p><L>{domain.description}</L></p><ul>{domain.features.map(feature => <li key={feature}><L>{feature}</L></li>)}</ul></div></div>;
}
export function ProjectMobilityEngineering({ mobility }: { mobility: Mobility }) {
 return <div className={styles.widget} data-mobility-engineering><ProjectMobilityEngines engines={mobility.engines}/><ProjectMobilityJourney/><a className={styles.publication} href={mobility.publication} target="_blank" rel="noopener noreferrer"><Linkedin size={17} aria-hidden/><L>View project publication</L><ExternalLink size={14} aria-hidden/></a></div>;
}
export function ProjectMobilityContribution({ items }: { items: string[] }) {
    const labels = ["Connected application workflows", "Applied AI experience", "Full-stack engineering"], marks = [Layers3, BrainCircuit, Network];
    return <div className={styles.personalContribution} data-mobility-contribution><h4><L>My engineering contribution.</L></h4><p><L>AI & Software Engineer within the five-person development team. My project experience connects intelligent capabilities with practical mobility and logistics workflows.</L></p><p className={styles.contributionContext}><L>The integrated engineering scope is outlined below; these capabilities are presented as collaborative work.</L></p><dl>{items.slice(0,3).map((text, index) => { const Icon = marks[index]; return <div key={text}><Icon size={21} strokeWidth={1.4} aria-hidden/><dt><L>{labels[index]}</L></dt><dd><L>{text}</L></dd></div>; })}</dl><details><summary><L>Team & supervision</L></summary><p><L>{items[3]}</L></p></details></div>;
}
