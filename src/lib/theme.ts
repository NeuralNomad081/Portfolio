"use client";
import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";


function subscribe(cb: () => void) {
    const obs = new MutationObserver(cb);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
}

const getSnapshot = (): Theme =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";

export function useTheme(): Theme {
    return useSyncExternalStore(subscribe, getSnapshot, () => "light");
}

export function setTheme(t: Theme) {
    document.documentElement.dataset.theme = t;
    try {
        localStorage.setItem("theme", t);
    } catch {
        /* storage unavailable — theme still applies for this visit */
    }
}

export function toggleTheme() {
    setTheme(getSnapshot() === "dark" ? "light" : "dark");
}

/** Re-applies the saved (or system) theme if something cleared the attribute, e.g. a client re-render of <html>. */
export function ensureTheme() {
    const el = document.documentElement;
    if (el.dataset.theme === "light" || el.dataset.theme === "dark") return;
    let t: string | null = null;
    try {
        t = localStorage.getItem("theme");
    } catch {
        /* ignore */
    }
    el.dataset.theme = t === "light" || t === "dark" ? t : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
