"use client";
import { useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ProjectCaseStudy } from "@/types/project";
import { DiagramFlow, type FlowEdge } from "./diagram-flow";
import { TechnologyMarks, architectureIcons, agentIcons, ingestionIcons, generationIcons } from "./architecture-marks";
import { useMediaQuery } from "@/hooks/use-media-query";
import styles from "./project-architecture.module.css";

const accents: Record<string, string> = { presentation: "#97b9d0", application: "#8ebcb2", intelligence: "#b6c9a4", retrieval: "#b8acd0", data: "#9aaec5", governance: "#c7b48d" };
function stateFor(id: string, selected: string, hover: string | null, edges: FlowEdge[]) {
    if (id === selected) return "selected";
    const emphasis = hover || selected;
    if (id === hover) return "preview";
    if (edges.some(edge => edge.from === emphasis && edge.to === id || edge.to === emphasis && edge.from === id)) return "related";
    return "quiet";
}
function Explanation({ title, text, label }: { title: string; text: string; label?: string }) {
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    return <div className={styles.explanation} aria-live="polite"><AnimatePresence initial={false} mode="wait"><motion.div key={title} initial={{ opacity: reduced ? 1 : 0 }} animate={{ opacity: 1 }} exit={{ opacity: reduced ? 1 : 0 }} transition={{ duration: reduced ? 0 : .12 }}>
        {label && <span className={styles.kicker}>{label}</span>}<strong>{title}</strong><p>{text}</p>
    </motion.div></AnimatePresence></div>;
}

export function ProjectArchitecture({ architecture }: { architecture: NonNullable<ProjectCaseStudy["architecture"]> }) {
    const [selected, setSelected] = useState("application"), [hover, setHover] = useState<string | null>(null);
    const active = architecture.nodes.find(node => node.id === (hover || selected)) || architecture.nodes[0];
    return <div className={styles.architecture} data-project-architecture style={{ "--flow-accent": active.accent || accents[hover || selected] || accents.intelligence } as CSSProperties}>
        <p className={styles.hint}>Select a layer to explore its responsibility.</p>
        <DiagramFlow edges={architecture.connections} emphasis={hover || selected} className={styles.system}>
            {architecture.nodes.map((node, index) => {
                const Icon = architectureIcons[node.id as keyof typeof architectureIcons] || architectureIcons.application;
                return <button type="button" key={node.id} className={styles.node} data-flow-node={node.id} data-relationship={stateFor(node.id, selected, hover, architecture.connections)}
                    style={{ "--accent": node.accent || accents[node.id] || accents.intelligence, "--order": index } as CSSProperties} aria-pressed={selected === node.id}
                    onClick={() => setSelected(node.id)} onFocus={() => { setHover(null); setSelected(node.id); }} onPointerEnter={() => setHover(node.id)} onPointerLeave={() => setHover(null)}>
                    <span className={styles.nodeHead}><Icon size={19} strokeWidth={1.4} aria-hidden="true" /><span>{node.label}</span></span>
                    <TechnologyMarks names={node.technologies} className={styles.marks} />
                </button>;
            })}
        </DiagramFlow>
        <Explanation title={active.label} text={active.description} />
        <details className={styles.relationships}><summary>Explore component relationships</summary><ul>{architecture.connections.map(edge => <li key={`${edge.from}-${edge.to}`}><strong>{architecture.nodes.find(node => node.id === edge.from)?.label} → {architecture.nodes.find(node => node.id === edge.to)?.label}</strong><span>{edge.label}</span></li>)}</ul></details>
        <p className={styles.note}>{architecture.note}</p>
    </div>;
}

export function ProjectAgents({ agents }: { agents: NonNullable<ProjectCaseStudy["agents"]> }) {
    const [selected, setSelected] = useState(0), [hover, setHover] = useState<number | null>(null);
    const orchestrator = agents.findIndex(agent => agent.kind === "orchestration");
    const edges = useMemo(() => agents.flatMap((agent, index) => agent.kind === "specialist" ? [{ from: `agent-${orchestrator}`, to: `agent-${index}` }] : []), [agents, orchestrator]);
    const active = agents[hover ?? selected];
    const button = (index: number) => {
        const agent = agents[index], Icon = agentIcons[index] || agentIcons[0];
        return <button type="button" key={agent.name} className={`${styles.node} ${agent.kind === "orchestration" ? styles.orchestrator : ""} ${agent.kind === "governance" ? styles.governance : ""}`}
            data-flow-node={`agent-${index}`} data-agent-kind={agent.kind} data-relationship={stateFor(`agent-${index}`, `agent-${selected}`, hover === null ? null : `agent-${hover}`, edges)} aria-pressed={index === selected}
            style={{ "--accent": agent.kind === "governance" ? accents.governance : index % 2 ? accents.application : accents.intelligence, "--order": index } as CSSProperties}
            onClick={() => setSelected(index)} onFocus={() => { setHover(null); setSelected(index); }} onPointerEnter={() => setHover(index)} onPointerLeave={() => setHover(null)}>
            <span className={styles.agentEyebrow}>{agent.kind === "governance" ? "Transversal responsibility" : agent.kind === "orchestration" ? "Coordination" : `0${index + 1} / Specialized processing`}</span>
            <span className={styles.nodeHead}><Icon size={22} strokeWidth={1.35} aria-hidden="true" /><span>{agent.name}</span></span>
            {agent.kind === "orchestration" && <TechnologyMarks names={["LangChain"]} className={styles.marks} />}
        </button>;
    };
    return <div className={styles.architecture} data-project-agents>
        <DiagramFlow kind="agents" edges={edges} emphasis={`agent-${hover ?? selected}`} className={styles.agents}>
            {orchestrator >= 0 && button(orchestrator)}
            {agents.map((agent, index) => agent.kind === "specialist" ? button(index) : null)}
        </DiagramFlow>
        <div className={styles.transversal}>{agents.map((agent, index) => agent.kind === "governance" ? button(index) : null)}</div>
        <Explanation title={active.name} text={active.description} label={active.kind === "governance" ? "Transversal architectural role" : active.kind === "orchestration" ? "Coordination" : "Specialized processing"} />
        <p className={styles.note}>Conceptual agent responsibilities are separated from deterministic authentication, authorization, business rules and audit logging.</p>
    </div>;
}

function RagPhase({ phase, steps, selected, hover, onSelect, onHover }: {
    phase: "ingestion" | "generation"; steps: NonNullable<ProjectCaseStudy["rag"]>["ingestion"];
    selected: string; hover: string | null; onSelect: (index: number) => void; onHover: (index: number | null) => void;
}) {
    const edges = useMemo(() => steps.slice(1).map((_, index) => ({ from: `${phase}-${index}`, to: `${phase}-${index + 1}` })), [steps, phase]);
    return <section className={styles.pipeline} data-rag-phase={phase} style={{ "--flow-accent": phase === "ingestion" ? accents.retrieval : accents.application } as CSSProperties}>
        <h4><span>{phase === "ingestion" ? "01" : "02"}</span>{phase === "ingestion" ? "Ingestion & indexing" : "Retrieval & generation"}</h4>
        <DiagramFlow edges={edges} emphasis={hover || selected} kind="pipeline" className={styles.pipelineNodes}>
            {steps.map((step, index) => {
                const Icon = (phase === "ingestion" ? ingestionIcons : generationIcons)[index] || ingestionIcons[0];
                const mark = phase === "ingestion" && index === 4 ? "Azure AI Search" : phase === "generation" && index === 3 ? "Azure AI Search" : phase === "generation" && index === 5 ? "Azure OpenAI GPT-4o" : null;
                const id = `${phase}-${index}`;
                return <button type="button" key={step.label} className={styles.node} data-flow-node={id} data-relationship={stateFor(id, selected, hover, edges)} aria-pressed={selected === id}
                    style={{ "--accent": phase === "ingestion" ? accents.retrieval : accents.application, "--order": index } as CSSProperties}
                    onClick={() => onSelect(index)} onFocus={() => { onHover(null); onSelect(index); }} onPointerEnter={() => onHover(index)} onPointerLeave={() => onHover(null)}>
                    <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
                    <span className={styles.stepIcon}>{mark ? <TechnologyMarks names={[mark]} className={styles.markOnly} /> : <Icon size={23} strokeWidth={1.35} aria-hidden="true" />}</span>
                    <span className={styles.stepTitle}>{step.label}</span>
                </button>;
            })}
        </DiagramFlow>
    </section>;
}
export function ProjectRag({ rag }: { rag: NonNullable<ProjectCaseStudy["rag"]> }) {
    const [selection, setSelection] = useState({ phase: "ingestion" as "ingestion" | "generation", index: 0 });
    const [hover, setHover] = useState<{ phase: "ingestion" | "generation"; index: number } | null>(null);
    const active = hover || selection, selected = rag[active.phase][active.index];
    return <div className={styles.architecture} data-project-rag>
        {(["ingestion", "generation"] as const).map(phase => <RagPhase key={phase} phase={phase} steps={rag[phase]} selected={`${selection.phase}-${selection.index}`} hover={hover ? `${hover.phase}-${hover.index}` : null}
            onSelect={index => setSelection({ phase, index })} onHover={index => setHover(index === null ? null : { phase, index })} />)}
        <Explanation title={selected.label} text={selected.description} />
        <p className={styles.note}>{rag.note}</p>
    </div>;
}
