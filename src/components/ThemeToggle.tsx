"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { ensureTheme, toggleTheme, useTheme } from "@/lib/theme";

export default function ThemeToggle() {
    const theme = useTheme();
    useEffect(() => {
        ensureTheme();
        const obs = new MutationObserver(ensureTheme);
        obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        return () => obs.disconnect();
    }, []);
    const dark = theme === "dark";
    return (
        <button
            type="button"
            onClick={toggleTheme}
            role="switch"
            aria-checked={dark}
            aria-label="Dark mode"
            className="relative h-9 w-16 shrink-0 rounded-full bg-surface-2 border border-line transition-colors"
        >
            <span
                className={`absolute top-1 left-1 grid h-7 w-7 place-items-center rounded-full transition-transform duration-300 ${
                    dark ? "translate-x-7 bg-volt text-[#1b1442]" : "translate-x-0 bg-violet text-white"
                }`}
            >
                {dark ? <Moon size={15} strokeWidth={2.5} /> : <Sun size={15} strokeWidth={2.5} />}
            </span>
        </button>
    );
}
