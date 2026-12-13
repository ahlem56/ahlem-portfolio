"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import { useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Weight, Package, Calculator, GitMerge, GitBranch, MessageSquareText, ScanText, BrainCircuit, Layers3, ClipboardList, UserCheck } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { ProjectCaseStudy } from "@/types/project";
import { DiagramFlow } from "./diagram-flow";
import { ProjectTechnologyIcon } from "./project-technology";
import styles from "./project-mobility-engines.module.css";

type Engine = NonNullable<ProjectCaseStudy["mobility"]>["engines"][number];
type Stage = { id: string; label: string; kind: "input" | "service" | "model" | "output"; text: string; technology?: string; icon?: typeof Weight };
const stages: Stage[][] = [
    [
        { id: "weight", label: "Parcel weight", kind: "input", icon: Weight, text: "Numerical input in kilograms. The report identifies parcel weight as one of the two pricing-model inputs." },
        { id: "category", label: "Parcel category", kind: "input", icon: Package, text: "Categorical parcel input. No category encoding or learned feature vector is documented." },
        { id: "angular", label: "Angular", technology: "Angular", kind: "service", text: "Collects parcel details and displays the price returned through the application. This is not distance-based trip fare calculation." },
        { id: "spring", label: "Spring Boot", technology: "Spring Boot", kind: "service", text: "Coordinates the application request and sends parcel weight and category to the Python inference API." },
        { id: "flask", label: "Python · Flask API", technology: "Flask", kind: "service", text: "The Python Flask service exposes the trained Random Forest Regressor through REST and returns its estimate to Spring Boot." },
        { id: "forest", label: "Random Forest Regressor", icon: GitBranch, kind: "model", text: "Parallel decision trees contribute numerical estimates. This conceptual forest does not reproduce the trained model's tree count, split rules, leaf values or hyperparameters." },
        { id: "aggregate", label: "Aggregate tree predictions", icon: GitMerge, kind: "service", text: "Random Forest regression combines predictions from multiple decision trees into a continuous estimate. The drawing explains the model family, not an inspected trained model configuration." },
        { id: "price", label: "Estimated shipping price", icon: Calculator, kind: "output", text: "Continuous numerical prediction in TND, returned to the Angular interface. No arbitrary example price or simulated pricing formula is used here." },
    ],
    [
        { id: "review", label: "Passenger feedback", icon: MessageSquareText, kind: "input", text: "An illustrative review supplies natural-language input. The example is not submitted to the original application or a live model." },
        { id: "text", label: "Text processing", icon: ScanText, kind: "service", text: "Conceptual preparation of review text. Highlighted phrases explain the presence of text input, not token attribution, a particular tokenizer or model explainability." },
        { id: "sentiment", label: "NLP sentiment analysis", icon: BrainCircuit, kind: "model", text: "The CV identifies BERT for review sentiment and automatic rating. The report documents NLP analysis. No checkpoint, fine-tuning setup or exact output taxonomy is established." },
        { id: "rating", label: "Rating & service-quality insights", icon: ClipboardList, kind: "output", text: "The report documents automatic rating and feedback categorization. No exact sentiment-to-star mapping or measured model performance is inferred." },
    ],
    [
        { id: "complaint", label: "Complaint submission", icon: MessageSquareText, kind: "input", text: "A fictional complaint illustrates the input. This demonstration neither sends the complaint nor assigns it a model-generated severity." },
        { id: "analysis", label: "Text analysis", icon: ScanText, kind: "service", text: "The complaint is analyzed for prioritization. The precise classifier, training data and text-processing implementation are not specified in the report." },
        { id: "severity", label: "Severity classification", icon: Layers3, kind: "model", text: "High, Medium and Low are the documented severity categories. No unsupported algorithm or classification score is assigned to the fictional complaint." },
        { id: "human", label: "Administrative review", icon: UserCheck, kind: "output", text: "Administrators review the prioritized queue and handle resolution. AI does not independently resolve complaints or take administrative actions." },
    ],
];
const edges = [
    [["weight", "angular"], ["category", "angular"], ["angular", "spring"], ["spring", "flask"], ["flask", "forest"], ["forest", "aggregate"], ["aggregate", "price"]],
    [["review", "text"], ["text", "sentiment"], ["sentiment", "rating"]],
    [["complaint", "analysis"], ["analysis", "severity"], ["severity", "human"]],
].map(list => list.map(([from, to]) => ({ from, to })));
const accents = ["#a7c6ae", "#afaed3", "#cfb386"];
function Forest() {
    return <LocalizedProps><span className={styles.forest} aria-label="Conceptual Random Forest visualization"><span className={styles.treeGroup}>{[0, 1, 2].map(tree => <svg key={tree} viewBox="0 0 180 130" aria-hidden><path className={styles.branch} d="M90 12V28L48 57M90 28l42 29M48 57 24 91m24-34 23 34m61-34-23 34m23-34 24 34"/>{[[90,12],[48,57],[132,57]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="6"/>)}{[24,71,109,156].map(x => <rect key={x} x={x-5} y="89" width="10" height="10" rx="2"/>)}<path className={styles.merge} d="M24 106V116H156V106M90 116V130"/></svg>)}</span><span><L>Conceptual Random Forest visualization.</L></span><small><L>Parallel trees illustrated; actual trained configuration unspecified.</L></small></span></LocalizedProps>;
}
function EngineDiagram({ index, engine, selected, onSelect }: { index: number; engine: Engine; selected: string; onSelect: (id: string) => void }) {
    const [hover, setHover] = useState<string | null>(null);
    const active = hover || selected, list = stages[index];
    const current = list.find(stage => stage.id === active) || list[0];
    return <div className={styles.diagram} data-engine-diagram={index}>
        <small className={styles.method}><L>{engine.method}</L></small><h5><L>{engine.title}</L></h5><p><L>{engine.description}</L></p>
        <DiagramFlow edges={edges[index]} emphasis={active} kind="pipeline" className={`${styles.flow} ${index === 0 ? styles.pricing : styles.language}`}>
            {list.map((stage, order) => { const Icon = stage.icon || BrainCircuit; const related = edges[index].some(edge => edge.from === active && edge.to === stage.id || edge.to === active && edge.from === stage.id); return <button key={stage.id} type="button" className={styles.node} data-flow-node={stage.id} data-kind={stage.kind} data-active={stage.id === active} data-related={related} data-engine-stage={stage.id} aria-pressed={stage.id === selected} style={{ "--order": order } as CSSProperties} onClick={() => onSelect(stage.id)} onFocus={() => onSelect(stage.id)} onPointerEnter={() => setHover(stage.id)} onPointerLeave={() => setHover(null)}>
                <span className={styles.nodeTop}>{stage.technology ? <ProjectTechnologyIcon name={stage.technology} size={27}/> : <Icon size={26} strokeWidth={1.4} aria-hidden/>}<small><L>{stage.kind}</L></small></span><strong><L>{stage.label}</L></strong>
                {stage.id === "weight" && <span className={styles.detail}><L>Numerical input · kg</L></span>}{stage.id === "category" && <span className={styles.detail}><L>Categorical input</L></span>}
                {stage.id === "flask" && <span className={styles.detail}><ProjectTechnologyIcon name="Python" size={15}/><L> Python inference service</L></span>}
                {stage.id === "forest" && <Forest/>}
                {stage.id === "price" && <span className={styles.detail}><L>Continuous numerical prediction · TND</L></span>}
                {stage.id === "review" && <span className={styles.message}><q><L>It was an </L><mark><L>excellent experience!</L></mark></q><small><L>Illustrative passenger review</L></small></span>}
                {stage.id === "text" && <span className={styles.words}><span><L>review</L></span><span><L>text</L></span><span><L>processing</L></span></span>}
                {stage.id === "sentiment" && <span className={styles.detail}><L>BERT · identified in the CV</L></span>}
                {stage.id === "rating" && <span className={styles.examples}><L>Positive / Neutral / Negative</L><small><L>Conceptual sentiment examples; exact model categories and star mapping unverified.</L></small></span>}
                {stage.id === "complaint" && <span className={styles.message}><q><L>My parcel arrived later than expected.</L></q><small><L>Fictional complaint · no live classification</L></small></span>}
                {stage.id === "severity" && <span className={styles.severity}><span><L>High</L></span><span><L>Medium</L></span><span><L>Low</L></span></span>}
                {stage.id === "human" && <span className={styles.detail}><L>Prioritized queue · Human decision · Resolution</L></span>}
            </button>; })}
        </DiagramFlow>
        <div className={styles.explanation} aria-live="polite"><strong><L>{current.label}</L></strong><p><L>{current.text}</L></p></div><p className={styles.note}><L>{engine.note}</L></p>
    </div>;
}
export function ProjectMobilityEngines({ engines }: { engines: Engine[] }) {
    const [engine, setEngine] = useState(0), [selections, setSelections] = useState(["forest", "sentiment", "human"]);
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)"), ref = useRef<HTMLDivElement>(null), visible = useInView(ref, { amount: .05 });
    const frame = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const box = frame.current;
        if (!box) return;
        let maximum = 0, viewportWidth = window.innerWidth;
        const observer = new ResizeObserver(() => {
            if (window.innerWidth !== viewportWidth) { viewportWidth = window.innerWidth; maximum = 0; }
            // Layout height is independent of the parent dialog's opening scale animation.
            maximum = Math.max(maximum, (box.firstElementChild as HTMLElement | null)?.offsetHeight || 0);
            box.style.minHeight = `${maximum}px`;
        });
        observer.observe(box); if (box.firstElementChild) observer.observe(box.firstElementChild);
        const mutation = new MutationObserver(() => { for (const child of box.children) observer.observe(child); });
        mutation.observe(box, { childList: true });
        return () => { observer.disconnect(); mutation.disconnect(); };
    }, []);
    return <div ref={ref} className={styles.engines} data-ai-engines data-running={visible && !reduced} style={{ "--accent": accents[engine], "--flow-accent": accents[engine] } as CSSProperties}><h4><L>Three intelligent engines. One connected platform.</L></h4><p><L>Independent capabilities, each with its own inputs and purpose.</L></p><LocalizedProps><div className={styles.selectors} role="group" aria-label="AI engines">{engines.map((item, index) => <button key={item.name} type="button" aria-pressed={index === engine} onClick={() => setEngine(index)}><small>0<L>{index+1}</L></small><L>{item.name}</L></button>)}</div></LocalizedProps>
        <div ref={frame} className={styles.engineFrame}><AnimatePresence mode="wait" initial={false}><motion.div key={engine} data-ai-engine={engine} initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: reduced ? 1 : 0 }} transition={{ duration: reduced ? 0 : .18 }}><EngineDiagram index={engine} engine={engines[engine]} selected={selections[engine]} onSelect={id => setSelections(previous => previous.map((value, index) => index === engine ? id : value))}/></motion.div></AnimatePresence></div>
    </div>;
}
