"use client";

import type { MouseEvent } from "react";
import { useLenis } from "@/providers/smooth-scroll-provider";

/** Preserve native anchors, keyboard destination focus and the shared scroll engine. */
export function useSectionNavigation() {
  const lenis = useLenis();
  return (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const immediate = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const focusTarget = () => requestAnimationFrame(() => {
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
        target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
      }
      target.focus({ preventScroll: true });
    });
    const offset = id === "home" || id === "about" ? 0 : -90;
    lenis?.start();
    if (lenis && !immediate) {
      lenis.scrollTo(id === "home" ? 0 : target, { offset, duration: 1.15, onComplete: focusTarget });
    } else {
      window.scrollTo({ top: id === "home" ? 0 : target.getBoundingClientRect().top + window.scrollY + offset, behavior: "instant" });
      focusTarget();
    }
    window.history.replaceState(null, "", `#${id}`);
  };
}
