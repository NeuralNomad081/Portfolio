"use client";
import { useSyncExternalStore } from "react";

const ID_KEY = "visitor_id";
const NUM_KEY = "visitor_number";

/** Anonymous, random, browser-local ID. No personal data or IP is ever stored. */
export function getVisitorId(): string | null {
    try {
        let id = localStorage.getItem(ID_KEY);
        if (!id) {
            id = crypto.randomUUID();
            localStorage.setItem(ID_KEY, id);
        }
        return id;
    } catch {
        return null;
    }
}

export function trackingAllowed() {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    return nav.doNotTrack !== "1" && nav.globalPrivacyControl !== true;
}

// ---- tiny shared store: online count, site totals, this visitor's number
type VisitorState = { online: number | null; totalViews: number | null; uniqueVisitors: number | null; myNumber: number | null };

let state: VisitorState = { online: null, totalViews: null, uniqueVisitors: null, myNumber: null };
const listeners = new Set<() => void>();

export function setVisitorState(patch: Partial<VisitorState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
}

export function readStoredNumber(): number | null {
    try {
        const n = Number(localStorage.getItem(NUM_KEY));
        return Number.isFinite(n) && n > 0 ? n : null;
    } catch {
        return null;
    }
}

export function storeNumber(n: number) {
    try {
        localStorage.setItem(NUM_KEY, String(n));
    } catch {
        /* ignore */
    }
}

const serverState: VisitorState = { online: null, totalViews: null, uniqueVisitors: null, myNumber: null };

export function useVisitorState(): VisitorState {
    return useSyncExternalStore(
        (cb) => {
            listeners.add(cb);
            return () => listeners.delete(cb);
        },
        () => state,
        () => serverState
    );
}
