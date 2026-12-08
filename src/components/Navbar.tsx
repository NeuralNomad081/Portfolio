"use client";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const links = [
    { href: "/#skills", label: "Skills" },
    { href: "/#experience", label: "Experience" },
    { href: "/#projects", label: "Projects" },
    { href: "/services", label: "Services" },
    { href: "/blog", label: "Blog" },
    { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
    return (
        <header className="fixed top-4 inset-x-0 z-40 flex justify-center px-4">
            <nav
                aria-label="Main"
                className="flex items-center gap-1 sm:gap-2 rounded-full bg-surface/80 backdrop-blur-md border border-line pl-2 pr-1.5 py-1.5 shadow-[0_12px_30px_-16px_rgb(var(--shadow-rgb)/0.5)]"
            >
                <Link
                    href="/"
                    className="grid h-9 w-9 place-items-center rounded-full bg-graphite text-volt font-pixel text-xl leading-none"
                    aria-label="Home"
                >
                    SP
                </Link>
                <ul className="hidden sm:flex items-center">
                    {links.map((l) => (
                        <li key={l.href}>
                            <Link
                                href={l.href}
                                className="block rounded-full px-3.5 py-2 text-sm font-medium text-muted hover:text-ink hover:bg-surface-2 transition-colors"
                            >
                                {l.label}
                            </Link>
                        </li>
                    ))}
                </ul>
                <Link href="/blog" className="sm:hidden rounded-full px-3 py-2 text-sm font-medium text-muted hover:text-ink">
                    Blog
                </Link>
                <Link href="/#contact" className="sm:hidden rounded-full px-3 py-2 text-sm font-medium text-muted hover:text-ink">
                    Contact
                </Link>
                <ThemeToggle />
            </nav>
        </header>
    );
}
