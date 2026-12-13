"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import { useCallback, useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { BrainCircuit, Trees, BookOpenCheck, Workflow, Boxes, Search, MessageSquareText, Network, Radio } from "lucide-react";
import type { Technology } from "@/types/toolkit";
import { experienceLabels } from "@/contents/toolkit";
import styles from "@/components/sections/stack.module.css";

const conceptIcons = { model: BrainCircuit, trees: Trees, retrieval: BookOpenCheck, agents: Workflow, embeddings: Boxes, search: Search, prompt: MessageSquareText, api: Network, socket: Radio };
export function TechnologyCard({ technology, duplicate, onActive }: {
    technology: Technology; duplicate: boolean; onActive: (id: string, active: boolean) => void;
}) {
    const id = useId();
    const trigger = useRef<HTMLButtonElement & HTMLDivElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pointerType = useRef("");
    const [position, setPosition] = useState<{ left: number; top: number; below: boolean } | null>(null);
    const cancelClose = () => { if (timer.current) clearTimeout(timer.current); };
    const close = useCallback(() => { if (timer.current) clearTimeout(timer.current); setPosition(null); onActive(id, false); }, [id, onActive]);
    const isOpen = !!position;
    useEffect(() => {
        if (!isOpen) return;
        const outside = (event: globalThis.PointerEvent) => {
            const target = event.target as Element;
            if (!trigger.current?.contains(target) && !target.closest('[role="tooltip"]')) close();
        };
        const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);
        window.addEventListener("resize", close);
        return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); window.removeEventListener("resize", close); };
    }, [isOpen, close]);
    useEffect(() => () => { if (timer.current) clearTimeout(timer.current); onActive(id, false); }, [id, onActive]);
    const open = () => {
        cancelClose();
        const rect = trigger.current?.getBoundingClientRect();
        if (!rect) return;
        setPosition({ left: Math.max(12, Math.min(rect.x + rect.width / 2 - 152, window.innerWidth - 316)), top: rect.top < 180 ? rect.bottom + 10 : rect.top - 10, below: rect.top < 180 });
        onActive(id, true);
    };
    const scheduleClose = () => {
        cancelClose();
        timer.current = setTimeout(() => { if (document.activeElement !== trigger.current) close(); }, 120);
    };
    const Icon = "concept" in technology.icon ? conceptIcons[technology.icon.concept] : null;
    const children = <>
        <span className={styles.logo} aria-hidden="true">
            {"src" in technology.icon ? <LocalizedProps><Image src={technology.icon.src} alt="" width={26} height={26} loading="eager" unoptimized className={technology.icon.light ? styles.lightLogo : undefined} /></LocalizedProps> : Icon ? <Icon size={25} strokeWidth={1.5} /> : null}
        </span><span><L>{technology.name}</L></span>
    </>;
    const shared = {
        ref: trigger, className: styles.card, "data-technology": technology.id,
        onPointerEnter: (event: PointerEvent) => { if (event.pointerType !== "touch") open(); },
        onPointerLeave: scheduleClose,
        onPointerDown: (event: PointerEvent) => { pointerType.current = event.pointerType; },
        onClick: () => { if (position) close(); else open(); },
    };
    return <>
        {duplicate ? <div {...shared}>{children}</div> : <button {...shared} type="button" aria-describedby={position ? id : undefined}
            onFocus={() => { if (pointerType.current !== "touch") requestAnimationFrame(open); }}
            onBlur={close} onKeyDown={event => { if (event.key === "Escape") close(); }}>{children}</button>}
        {position && createPortal(<div id={id} role="tooltip" className={styles.tooltip}
            style={{ left: position.left, top: position.top, transform: position.below ? undefined : "translateY(-100%)" }}
            onPointerEnter={cancelClose} onPointerLeave={scheduleClose}>
            <span className={styles.experience}><L>{experienceLabels[technology.experienceType]}</L></span>
            <strong><L>{technology.name}</L></strong><p><L>{technology.description}</L></p>
            {technology.documentedProjects && <span className={styles.project}><L>{technology.documentedProjects}</L></span>}
        </div>, document.body)}
    </>;
}
