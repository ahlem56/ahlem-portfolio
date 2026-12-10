"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { useMediaQuery } from "@/hooks/use-media-query";
import styles from "./project-architecture.module.css";

export type FlowEdge = { from: string; to: string; label?: string };
type Line = FlowEdge & { d: string };

// Measure only on layout/content resize. Motion itself stays in SVG/CSS.
export function DiagramFlow({ edges, emphasis, className = "", children, kind = "system" }: {
    edges: FlowEdge[]; emphasis: string; className?: string; children: ReactNode; kind?: "system" | "agents" | "pipeline" | "matching";
}) {
    const ref = useRef<HTMLDivElement>(null);
    const id = useId().replace(/:/g, "");
    const visible = useInView(ref, { amount: .08 });
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const [geometry, setGeometry] = useState<{ width: number; height: number; lines: Line[] }>({ width: 1, height: 1, lines: [] });
    useEffect(() => {
        const root = ref.current;
        if (!root) return;
        let frame = 0, active = true;
        const measure = () => {
            if (!active) return;
            const box = (key: string) => root.querySelector<HTMLElement>(`[data-flow-node="${key}"]`);
            const lines = edges.flatMap((edge, edgeIndex) => {
                const a = box(edge.from), b = box(edge.to);
                if (!a || !b) return [];
                const ax = a.offsetLeft + a.offsetWidth / 2, ay = a.offsetTop + a.offsetHeight / 2;
                const bx = b.offsetLeft + b.offsetWidth / 2, by = b.offsetTop + b.offsetHeight / 2;
                let d: string;
                if (Math.abs(ay - by) < 10) {
                    const way = bx > ax ? 1 : -1;
                    d = `M${ax + way * a.offsetWidth / 2},${ay}L${bx - way * b.offsetWidth / 2 - way * 3},${by}`;
                } else if (kind === "agents" && root.clientWidth < 650) {
                    // A left-side coordination spine reaches each mobile agent without crossing peers.
                    const lane = 9;
                    d = `M${a.offsetLeft},${ay}H${lane}V${by}H${b.offsetLeft - 3}`;
                } else if (by > ay) {
                    const start = a.offsetTop + a.offsetHeight, end = b.offsetTop - 3, middle = (start + end) / 2;
                    const gap = parseFloat(getComputedStyle(root).rowGap) || 32;
                    if (end - start > gap + 8) {
                        const inset = kind === "matching" ? 5 + (edgeIndex % 3) * 5 : 5;
                        const lane = bx < root.clientWidth / 2 ? inset : root.clientWidth - inset;
                        d = `M${ax},${start}V${start + gap / 3}H${lane}V${end - gap / 4}H${bx}V${end}`;
                    } else d = `M${ax},${start}V${middle}H${bx}V${end}`;
                } else {
                    // Wrapped pipeline continuation runs through the inter-row gap.
                    const start = a.offsetTop + a.offsetHeight, end = b.offsetTop - 3, middle = (start + end) / 2;
                    d = `M${ax},${start}V${middle}H${bx}V${end}`;
                }
                return [{ ...edge, d }];
            });
            const next = { width: root.clientWidth, height: root.clientHeight, lines };
            setGeometry(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
        };
        const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
        const observer = new ResizeObserver(schedule);
        observer.observe(root);
        root.querySelectorAll("[data-flow-node]").forEach(node => observer.observe(node));
        schedule(); void document.fonts.ready.then(schedule);
        return () => { active = false; cancelAnimationFrame(frame); observer.disconnect(); };
    }, [edges, kind]);
    return <div ref={ref} className={`${styles.flow} ${className}`} data-running={visible && !reduced} data-reduced={reduced} data-flow-kind={kind}>
        <svg className={styles.connections} viewBox={`0 0 ${geometry.width} ${geometry.height}`} aria-hidden="true">
            <defs><marker id={`flow-${id}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="none" stroke="currentColor" strokeWidth="1" /></marker></defs>
            {geometry.lines.map((edge, index) => <g key={`${edge.from}-${edge.to}`} data-connected={edge.from === emphasis || edge.to === emphasis} style={{ "--edge-delay": `${.15 + index * .065}s` } as React.CSSProperties}>
                <path className={styles.connectionBase} d={edge.d} pathLength="1" markerEnd={`url(#flow-${id})`} />
                <path className={styles.connectionTravel} d={edge.d} pathLength="100" />
            </g>)}
        </svg>
        {children}
    </div>;
}
