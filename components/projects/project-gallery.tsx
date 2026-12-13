"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, ZoomIn, ZoomOut } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { ProjectScreenshot } from "@/types/project";
import shared from "./project-case-study.module.css";
import styles from "./project-gallery.module.css";

export function ProjectGallery({ images }: { images: ProjectScreenshot[] }) {
    const [{ index, direction }, setSelection] = useState({ index: 0, direction: 1 });
    const [enlarged, setEnlarged] = useState(false), [zoomed, setZoomed] = useState(false), [height, setHeight] = useState<number>();
    const root = useRef<HTMLDivElement>(null), figure = useRef<HTMLElement>(null), thumbnails = useRef<HTMLDivElement>(null), viewer = useRef<HTMLDivElement>(null);
    const touch = useRef({ x: 0, y: 0 });
    const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
    const returnPosition = useRef<{ element: HTMLElement; top: number; left: number } | null>(null);
    const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
    const image = images[index], extended = image.width / image.height < 1.8;
    const select = (next: number, movement = next > index ? 1 : -1) => { setSelection({ index: next, direction: movement }); setZoomed(false); if (viewer.current) viewer.current.scrollTo(0, 0); };
    const navigate = (delta: number) => select((index + delta + images.length) % images.length, delta);
    const keyboard = (event: React.KeyboardEvent) => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault(); event.stopPropagation(); navigate(event.key === "ArrowRight" ? 1 : -1);
        }
    };
    useEffect(() => {
        const strip = thumbnails.current, selected = strip?.children[index] as HTMLElement | undefined;
        if (strip && selected) strip.scrollTo({ left: selected.offsetLeft - (strip.clientWidth - selected.offsetWidth) / 2, behavior: reduced ? "instant" : "smooth" });
    }, [index, reduced]);
    useEffect(() => {
        const element = figure.current;
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => setHeight(entry.borderBoxSize[0]?.blockSize || element.offsetHeight));
        observer.observe(element);
        return () => observer.disconnect();
    }, [index]);
    const openViewer = () => {
        const element = root.current?.closest<HTMLElement>("[data-lenis-prevent]");
        if (element) returnPosition.current = { element, top: element.scrollTop, left: element.scrollLeft };
        setEnlarged(true); setZoomed(false);
    };
    const media = (large = false) => image.src ? <LocalizedProps><Image src={image.src} alt={image.title} width={image.width} height={image.height} draggable={false}
        unoptimized={large} sizes={large ? undefined : extended ? "(max-width: 700px) 85vw, 650px" : "(max-width: 700px) 85vw, 1000px"} className={styles.screenshot} /></LocalizedProps> :
        <div className={styles.unavailable}><strong><L>{image.title}</L></strong><p><L>{image.availabilityNote || "Preview unavailable."}</L></p></div>;
    return <>
        <div ref={root} className={styles.gallery} data-project-gallery onKeyDown={keyboard}>
            <div className={styles.toolbar}>
                <span className={shared.kicker}><L>Application walkthrough</L></span>
                <div className={styles.actions}>
                    <span aria-live="polite" data-gallery-counter><L>{String(index + 1).padStart(2, "0")}</L> / <L>{String(images.length).padStart(2, "0")}</L></span>
                    <LocalizedProps><button type="button" aria-label="Previous screenshot" onClick={() => navigate(-1)}><ArrowLeft size={17} /></button></LocalizedProps>
                    <LocalizedProps><button type="button" aria-label="Next screenshot" onClick={() => navigate(1)}><ArrowRight size={17} /></button></LocalizedProps>
                </div>
            </div>
            <motion.div className={styles.adaptiveFrame} animate={{ height: height || "auto" }} transition={{ duration: reduced ? 0 : .38, ease: [.22, 1, .36, 1] }}>
                <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                    <motion.figure ref={figure} key={image.id} custom={direction} data-gallery-slide={image.id} data-layout={extended ? "extended" : "landscape"} className={styles.figure}
                        variants={{ enter: (way: number) => ({ opacity: 0, x: reduced ? 0 : way * 12 }), visible: { opacity: 1, x: 0 }, exit: (way: number) => ({ opacity: 0, x: reduced ? 0 : way * -8 }) }}
                        initial="enter" animate="visible" exit="exit" transition={{ duration: reduced ? 0 : .24 }}>
                        <div className={styles.imageWell} onTouchStart={event => { touch.current = { x: event.changedTouches[0].clientX, y: event.changedTouches[0].clientY }; }}
                            onTouchEnd={event => {
                                const dx = event.changedTouches[0].clientX - touch.current.x, dy = event.changedTouches[0].clientY - touch.current.y;
                                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) navigate(dx < 0 ? 1 : -1);
                            }}>
                            {image.src ? <LocalizedProps><button type="button" className={styles.enlargeImage} onClick={openViewer} aria-label={`Enlarge ${image.title}`}><L>{media()}</L><span className={styles.enlargeHint}><Expand size={13} /><L>Inspect interface</L></span></button></LocalizedProps> : media()}
                        </div>
                        <figcaption className={styles.caption}>
                            <span className={styles.imageNumber}><L>{String(index + 1).padStart(2, "0")}</L> / <L>{String(images.length).padStart(2, "0")}</L></span>
                            <h4><L>{image.title}</L></h4><p><L>{image.description}</L></p>
                            <LocalizedProps><button type="button" className={styles.textButton} disabled={!image.src} onClick={openViewer} aria-label="Enlarge screenshot"><Expand size={15} /><L>View full resolution</L></button></LocalizedProps>
                        </figcaption>
                    </motion.figure>
                </AnimatePresence>
            </motion.div>
            <LocalizedProps><div ref={thumbnails} className={styles.thumbnails} aria-label="Choose screenshot" data-gallery-thumbnails data-lenis-prevent>
                {images.map((item, i) => <LocalizedProps key={item.id}><button type="button" key={item.id} aria-label={`Screenshot ${i + 1}: ${item.title}`} aria-current={i === index ? "true" : undefined} onClick={() => select(i)}>
                    <span className={styles.thumbnailImage}>{item.src && <LocalizedProps><Image src={item.src} alt="" fill sizes="110px" className={styles.thumbnailPreview} /></LocalizedProps>}</span>
                    <span className={styles.thumbnailLabel}><L>{String(i + 1).padStart(2, "0")}</L></span>
                </button></LocalizedProps>)}
            </div></LocalizedProps>
        </div>
        <Dialog open={enlarged} onOpenChange={setEnlarged}>
            <DialogContent className={`${shared.lightbox} ${styles.viewer}`} onKeyDown={keyboard}
                onCloseAutoFocus={event => {
                    event.preventDefault();
                    root.current?.querySelector<HTMLButtonElement>(`[data-gallery-slide="${image.id}"] button`)?.focus({ preventScroll: true });
                    const saved = returnPosition.current;
                    if (saved) requestAnimationFrame(() => saved.element.scrollTo({ top: saved.top, left: saved.left, behavior: "instant" }));
                }}>
                <DialogHeader className="sr-only"><DialogTitle><L>{image.title}</L></DialogTitle><DialogDescription><L>{image.description}</L></DialogDescription></DialogHeader>
                <div className={styles.viewerToolbar}>
                    <span><L>{String(index + 1).padStart(2, "0")}</L> / <L>{String(images.length).padStart(2, "0")}</L></span>
                    <LocalizedProps><button type="button" onClick={() => navigate(-1)} aria-label="Previous enlarged screenshot"><ArrowLeft size={18} /></button></LocalizedProps>
                    <LocalizedProps><button type="button" onClick={() => navigate(1)} aria-label="Next enlarged screenshot"><ArrowRight size={18} /></button></LocalizedProps>
                    <LocalizedProps><button type="button" disabled={!image.src} onClick={() => { setZoomed(value => !value); viewer.current?.scrollTo(0, 0); }} aria-label={zoomed ? "Fit image" : "Zoom image"}>{zoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}</button></LocalizedProps>
                </div>
                <div ref={viewer} className={styles.viewerScroll} data-zoomed={zoomed} data-lenis-prevent
                    onPointerDown={event => {
                        if (!zoomed || event.pointerType === "touch" || event.button !== 0) return;
                        event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId);
                        drag.current = { x: event.clientX, y: event.clientY, left: event.currentTarget.scrollLeft, top: event.currentTarget.scrollTop };
                        event.currentTarget.dataset.dragging = "true";
                    }} onPointerMove={event => { if (drag.current) { event.currentTarget.scrollLeft = drag.current.left + drag.current.x - event.clientX; event.currentTarget.scrollTop = drag.current.top + drag.current.y - event.clientY; } }}
                    onPointerUp={event => { drag.current = null; delete event.currentTarget.dataset.dragging; }} onLostPointerCapture={event => { drag.current = null; delete event.currentTarget.dataset.dragging; }}>
                    <div className={styles.viewerCanvas} style={zoomed ? { width: Math.max(image.width, 1400) } : undefined}><L>{media(true)}</L></div>
                </div>
                <p className={styles.viewerCaption}><L>{image.title}</L><span><L>{zoomed ? "Drag to pan · Scroll to explore" : "Zoom to inspect the interface"}</L></span></p>
            </DialogContent>
        </Dialog>
    </>;
}
