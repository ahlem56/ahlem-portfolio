"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import { useEffect, useRef, useState } from "react";
import { Car, Flag, MapPin, RotateCcw, ArrowRight } from "lucide-react";
import { useInView } from "framer-motion";
import { useMediaQuery } from "@/hooks/use-media-query";
import styles from "./project-mobility-journey.module.css";

const route = "M65 325H150Q180 325 180 295V220Q180 190 210 190H345Q375 190 375 160V105Q375 75 405 75H565Q595 75 595 105V145Q595 175 625 175H655";
type Point = { x: number; y: number };
export function ProjectMobilityJourney() {
    const [reached, setReached] = useState(1), [moving, setMoving] = useState(false), [points, setPoints] = useState<Point[]>([]);
    const root = useRef<HTMLDivElement>(null), mapViewport = useRef<HTMLDivElement>(null), path = useRef<SVGPathElement>(null), completed = useRef<SVGPathElement>(null), vehicle = useRef<SVGGElement>(null), frame = useRef(0), busy = useRef(false), target = useRef(0);
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)"), visible = useInView(root, { amount: .1 });
    function position(fraction: number) {
        const track = path.current;
        if (!track) return;
        const length = track.getTotalLength(), point = track.getPointAtLength(length * fraction);
        vehicle.current?.setAttribute("transform", `translate(${point.x} ${point.y})`);
        if (completed.current) { completed.current.style.strokeDasharray = `${length}`; completed.current.style.strokeDashoffset = `${length * (1 - fraction)}`; }
        const viewport = mapViewport.current, map = track.ownerSVGElement;
        if (viewport && map && viewport.scrollWidth > viewport.clientWidth) viewport.scrollLeft = Math.max(0, point.x / 720 * map.clientWidth - viewport.clientWidth / 2);
    }
    useEffect(() => {
        frame.current = requestAnimationFrame(() => { const track = path.current;
        if (track) { const length = track.getTotalLength(); setPoints(Array.from({ length: 9 }, (_, i) => { const p = track.getPointAtLength(length * i / 8); return { x: p.x, y: p.y }; })); position(0); } });
        return () => cancelAnimationFrame(frame.current);
    }, []);
    useEffect(() => {
        if (reduced && busy.current) { cancelAnimationFrame(frame.current); frame.current = requestAnimationFrame(() => { busy.current = false; setMoving(false); position(target.current); setReached(Math.round(target.current * 8) + 1); }); }
    }, [reduced]);
    function advance() {
        if (busy.current || reached === 9) return;
        const next = reached + 1, from = (reached - 1) / 8, to = reached / 8; target.current = to;
        if (reduced) { position(to); setReached(next); return; }
        busy.current = true; setMoving(true);
        const start = performance.now();
        const tick = (now: number) => {
            const t = Math.min(1, (now - start) / 850), eased = t * t * (3 - 2 * t);
            position(from + (to - from) * eased);
            if (t < 1) frame.current = requestAnimationFrame(tick);
            else { busy.current = false; setMoving(false); setReached(next); }
        };
        frame.current = requestAnimationFrame(tick);
    }
    function reset() { cancelAnimationFrame(frame.current); busy.current = false; setMoving(false); setReached(1); position(0); }
    const percentage = Math.round(reached / 9 * 100);
    return <div ref={root} className={styles.journey} data-journey data-running={visible && !reduced} data-moving={moving}>
        <small><L>Illustrative journey workflow — fictional route.</L></small><h4><L>From departure to destination.</L></h4>
        <p className={styles.mapHint}><L>Pan the map to explore. The view follows the vehicle as it advances.</L></p>
        <LocalizedProps><div ref={mapViewport} className={styles.mapFrame} tabIndex={0} role="region" aria-label="Fictional route map. Scroll horizontally on small screens to explore."><div className={styles.mapLabel}><MapPin size={13} aria-hidden/><L>Illustrative district</L><span><L>No live location</L></span></div>
            <LocalizedProps><svg className={styles.map} viewBox="0 0 720 410" role="img" aria-label={`Fictional route: ${reached} of nine checkpoints reached${moving ? ", vehicle moving to the next checkpoint" : ""}. Current checkpoint ${reached}.`}>
                <defs><pattern className={styles.blocks} id="mobility-blocks" width="130" height="100" patternUnits="userSpaceOnUse"><rect x="13" y="13" width="43" height="27" rx="4"/><rect x="69" y="13" width="46" height="27" rx="4"/><rect x="13" y="53" width="102" height="32" rx="4"/></pattern></defs>
                <rect width="720" height="410" fill="#20251f"/><rect width="720" height="410" fill="url(#mobility-blocks)"/>
                <path className={styles.water} d="M0 0H235L208 22 138 38 85 75 0 90Z"/><path className={styles.park} d="M440 250h115q20 0 20 20v70H425v-70q0-20 15-20Z"/>
                <g className={styles.streets}><path d="M0 145H720M0 250H720M0 365H720M110 0V410M275 0V410M475 0V410M655 0V410"/><path d="M0 105H310Q340 105 340 135V410M0 295H720M235 0V410M535 0V410"/></g>
                <path d={route} className={styles.mainRoad}/><path ref={path} d={route} className={styles.pending}/><path ref={completed} d={route} className={styles.completed} data-completed-route/>
                <g className={styles.placeNames}><text x="62" y="39"><L>NORTH BASIN</L></text><text x="432" y="309"><L>SAGE GARDENS</L></text><text x="275" y="355"><L>ILLUSTRATIVE DISTRICT</L></text></g>
                {points.map((p, i) => { const state = i === reached-1 ? "current" : i < reached ? "reached" : "pending"; return <g key={i} transform={`translate(${p.x} ${p.y})`} data-checkpoint data-reached={i < reached} data-status={state}><title><L>{`Checkpoint ${i+1}: ${state}`}</L></title>{state === "current" && <circle className={styles.pulse} r="20"/>}<circle className={styles.checkpoint} r="12"/><text className={styles.number} y="4" textAnchor="middle"><L>{i+1}</L></text><text className={styles.stateLabel} x={state === "current" ? 52 : 18} y={state === "current" ? -27 : -16} textAnchor="middle"><L>{state === "current" ? "Current" : state === "reached" ? "✓" : ""}</L></text></g>; })}
                <g ref={vehicle} className={styles.vehicle} transform="translate(65 325)" data-vehicle><rect x="-21" y="-52" width="42" height="33" rx="9"/><Car x="-13" y="-47" width="26" height="23" strokeWidth="1.5"/><path d="m-5-20 5 7 5-7"/></g>
                <MapPin x="39" y="342" width="18" height="18" className={styles.endpoint}/><text x="63" y="357" className={styles.endpoint}><L>Departure</L></text><Flag x="628" y="198" width="17" height="17" className={styles.endpoint}/><text x="655" y="232" className={styles.endpoint} textAnchor="middle"><L>Destination</L></text>
            </svg></LocalizedProps>
        </div></LocalizedProps>
        <div className={styles.progressPanel}><div><small><L>Checkpoints reached</L></small><strong aria-live="polite" data-journey-counter><L>{reached}</L> / 9</strong></div><div><small><L>Checkpoint completion</L></small><strong data-journey-percentage><L>{percentage}</L>%</strong></div><LocalizedProps><div className={styles.progressTrack} role="progressbar" aria-label="Checkpoint completion" aria-valuemin={0} aria-valuemax={9} aria-valuenow={reached} aria-valuetext={`${reached} of nine checkpoints, ${percentage}% checkpoint completion`}><span style={{ width: `${reached / 9 * 100}%` }}/></div></LocalizedProps></div>
        <LocalizedProps><div className={styles.legend} aria-label="Checkpoint legend"><span><L>✓ Reached</L></span><span><L>◎ Current</L></span><span><L>○ Pending</L></span></div></LocalizedProps>
        <div className={styles.controls}><button type="button" onClick={advance} disabled={moving || reached === 9}><ArrowRight size={15} aria-hidden/><L>{moving ? "Reaching next checkpoint…" : "Reach next checkpoint"}</L></button><button type="button" onClick={reset}><RotateCcw size={14} aria-hidden/><L>Reset journey</L></button><p role="status"><L>{reached === 9 ? "Journey completed." : moving ? "Driver-confirmed progression in progress." : `Current checkpoint ${reached}. Awaiting driver confirmation.`}</L></p></div>
        <p className={styles.explanation}><L>SpeedyGo divides the calculated vehicle route into nine checkpoints. Drivers explicitly confirm their progression, while the application updates and persists the corresponding checkpoint states to provide visibility into the journey.</L></p><p className={styles.note}><L>Illustration only; not connected to the original backend. Checkpoint completion is not distance traveled. No continuous autonomous GPS tracking, IoT telemetry or live location streaming.</L></p>
    </div>;
}
