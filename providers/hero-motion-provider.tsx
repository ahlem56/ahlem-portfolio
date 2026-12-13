"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useAnimationControls, useReducedMotion } from "framer-motion";

export const HERO_ENTRANCE = { portrait: 0.08, introduction: 0.22, headline: 0.4, details: 1.05 } as const;
const EntranceContext = createContext<ReturnType<typeof useAnimationControls> | null>(null);

/** One entrance clock shared by the hero scene and the identity header. */
export function HeroMotionProvider({ children }: { children: ReactNode }) {
  const controls = useAnimationControls();
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    let switching = false; try { switching = sessionStorage.getItem("locale-switching") === "1"; sessionStorage.removeItem("locale-switching"); } catch {}
    void controls.start(reducedMotion || switching ? "still" : "visible");
  }, [controls, reducedMotion]);
  return <EntranceContext.Provider value={controls}>{children}</EntranceContext.Provider>;
}

export function useHeroEntrance() {
  const controls = useContext(EntranceContext);
  if (!controls) throw new Error("Hero entrance requires HeroMotionProvider");
  return controls;
}
