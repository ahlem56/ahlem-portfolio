"use client";
import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (notify: () => void) => {
    const media = window.matchMedia(query);
    media.addEventListener("change", notify);
    return () => media.removeEventListener("change", notify);
};
const snapshot = () => window.matchMedia(query).matches;
const serverSnapshot = () => false;

// Match server HTML during hydration, then read the browser preference.
export function useToolkitReducedMotion() {
    return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
