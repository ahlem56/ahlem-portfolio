"use client";

import { L, LocalizedProps } from "@/components/ui/localized";


import CvDownload from "@/components/widgets/cv-download";


import { useEffect, useRef, useState, useId, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { ArrowUpRight, Github, Menu, X } from "lucide-react";
import { profile } from "@/contents/profile";
import { HERO_ENTRANCE, useHeroEntrance } from "@/providers/hero-motion-provider";
import LanguageSwitcher from "@/components/widgets/language-switcher";
import { useLanguage } from "@/providers/language-provider";
import { useLenis } from "@/providers/smooth-scroll-provider";
import { useSectionNavigation } from "@/hooks/use-section-navigation";

export default function Navbar() {
  const { dict } = useLanguage();
  const entrance = useHeroEntrance();
  const lenis = useLenis();
  const navigate = useSectionNavigation();
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const [floating, setFloating] = useState(false);
  const [activeSection,setActiveSection]=useState("home");
  const floatingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(true);
  const menu = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const links = [
    { label: dict.nav.home, id: "home" },
    { label: dict.nav.about, id: "about" },
    { label: dict.nav.projects, id: "projects" },
    { label: dict.nav.roadmap, id: "roadmap" },
    { label: dict.nav.contact, id: "contact" },
  ];

  useMotionValueEvent(scrollY, "change", value => {
    const next = value > window.innerHeight * 0.6;
    const current=["home","about","projects","roadmap","contact"].filter(id=>{const section=document.getElementById(id);return section&&section.getBoundingClientRect().top<=Math.max(120,window.innerHeight*.25);}).pop()||"home";
    setActiveSection(current);
    if (floatingRef.current !== next) { floatingRef.current = next; setFloating(next); }
  });
  useEffect(() => {
    const update = () => {
      const next = window.scrollY > window.innerHeight * 0.6;
      if (floatingRef.current !== next) { floatingRef.current = next; setFloating(next); }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const trigger = menuButton.current;
    const main = document.querySelector("main");
    const wasInert = main?.inert ?? false;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (main) main.inert = true;
    lenis?.stop();
    const focusMenu = () => menu.current?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true });
    const frame = requestAnimationFrame(focusMenu);
    const keydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || (event.target instanceof Element && event.target.closest('[data-slot="dropdown-menu-content"]'))) return;
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); }
      if (event.key !== "Tab") return;
      const controls = Array.from(header.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])') ?? [])
        .filter(element => element.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const containFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!header.current?.contains(event.target) && !event.target.closest('[data-slot="dropdown-menu-content"]')) focusMenu();
    };
    document.addEventListener("keydown", keydown);
    document.addEventListener("focusin", containFocus);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", keydown);
      document.removeEventListener("focusin", containFocus);
      document.body.style.overflow = overflow;
      if (main) main.inert = wasInert;
      lenis?.start();
      if (restoreFocus.current && trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [open, lenis]);

  function go(event: MouseEvent<HTMLAnchorElement>, id: string) {
    restoreFocus.current = false;
    setOpen(false);
    navigate(event, id);
  }

  return (
    <LocalizedProps><motion.header ref={header} initial="hidden" animate={entrance}
      variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { delay: HERO_ENTRANCE.details, duration: 0.65 } }, still: { opacity: 1, transition: { duration: 0 } } }}
      className="cinematic-nav" data-floating={floating} data-menu-open={open}
      role={open ? "dialog" : undefined} aria-modal={open || undefined} aria-label={open ? dict.nav.menuLabel : undefined}>
      <LocalizedProps><nav className="cinematic-nav-inner" aria-label="Main navigation">
        <a className="nav-identity" href="#home" onClick={event => go(event, "home")}>
          <span><L>{profile.name}</L></span><small><L>{profile.title}</L></small>
        </a>
        <LocalizedProps><a className="nav-profile" href={profile.github} target="_blank" rel="noopener noreferrer" aria-label="@ahlem56 on GitHub (opens a new tab)">
          <Github size={14} aria-hidden="true" /><span><L>@ahlem56</L></span><ArrowUpRight size={12} aria-hidden="true" />
        </a></LocalizedProps>
        <div className="nav-desktop-links">
          {links.map(link => <a key={link.id} aria-current={activeSection===link.id?"location":undefined} href={`#${link.id}`} onClick={event => go(event, link.id)}><L>{link.label}</L></a>)}
          <CvDownload className="nav-cv" compact /><LanguageSwitcher />
        </div>
        <div className="nav-end"><span className="nav-language"><LanguageSwitcher/></span>
          <span className="nav-availability"><i aria-hidden="true" /><L>Open to work </L><span className="nav-location"><L>&middot; Based in Tunisia</L></span></span>
          <LocalizedProps><button ref={menuButton} type="button" className="nav-menu-toggle" onClick={() => { restoreFocus.current = true; setOpen(value => !value); }}
            aria-label={open ? dict.nav.closeMenu : dict.nav.openMenu} aria-expanded={open} aria-controls={open ? menuId : undefined}>
            {open ? <X size={19} /> : <Menu size={19} />}
          </button></LocalizedProps>
        </div>
      </nav></LocalizedProps>
      <AnimatePresence>
        {open && <motion.div ref={menu} id={menuId} className="cinematic-menu"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : 0.2 }}>
          <p className="menu-label"><L>Ahlem Bouchahoua / Portfolio</L></p>
          {links.map((link, index) => <a key={link.id} aria-current={activeSection===link.id?"location":undefined} href={`#${link.id}`} onClick={event => go(event, link.id)}>
            <small>0<L>{index + 1}</L></small><L>{link.label}</L><ArrowUpRight size={25} aria-hidden="true" />
          </a>)}
          <div className="menu-footer">
            <CvDownload className="nav-cv" />
            <LanguageSwitcher />
          </div>
        </motion.div>}
      </AnimatePresence>
    </motion.header></LocalizedProps>
  );
}
