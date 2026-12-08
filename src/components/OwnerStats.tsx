"use client";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { LogOut } from "lucide-react";
/**
 * Owner-only, read-only visitor stats. Blog posts are not editable here or anywhere in
 * production: they live as Markdown files in the repo (see src/lib/blog.ts).
 */
import { browserSupabase, OWNER_EMAIL } from "@/lib/supabase";
import VisitorStats from "./VisitorStats";

export default function OwnerStats() {
    const sb = browserSupabase();
    const [session, setSession] = useState<Session | null>(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        if (!sb) return;
        sb.auth.getSession().then(({ data }) => {
            setSession(data.session);
            setReady(true);
        });
        const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
        return () => data.subscription.unsubscribe();
    }, [sb]);

    if (!sb) {
        return <Notice title="Supabase isn't configured">Add the Supabase URL and publishable key to the environment.</Notice>;
    }
    if (!ready) return <p className="mx-auto max-w-3xl font-pixel text-2xl text-muted">loading_</p>;
    if (!session) return <SignIn />;
    if (session.user.email !== OWNER_EMAIL) {
        return (
            <Notice title="These stats are private">
                You&apos;re signed in as {session.user.email}, which can&apos;t view them.{" "}
                <button className="font-semibold text-violet underline" onClick={() => sb.auth.signOut()}>
                    Sign out
                </button>
            </Notice>
        );
    }
    return <Dashboard onSignOut={() => sb.auth.signOut()} />;
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="clay mx-auto max-w-lg p-8">
            <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
            <p className="mt-3 text-muted">{children}</p>
        </div>
    );
}

function SignIn() {
    const sb = browserSupabase()!;
    const [email, setEmail] = useState("");
    const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
    const [error, setError] = useState("");

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setState("sending");
        const { error } = await sb.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: `${window.location.origin}/stats`, shouldCreateUser: false },
        });
        if (error) {
            // Accounts are never created here; don't reveal which emails exist.
            setError("Couldn't send a sign-in link. Try again later.");
            setState("error");
        } else setState("sent");
    }

    return (
        <div className="clay mx-auto max-w-md p-8">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink">Site stats</h1>
            {state === "sent" ? (
                <p className="mt-4 text-muted">
                    Check {email} for a sign-in link. Open it in this browser to get back here.
                </p>
            ) : (
                <form onSubmit={submit} className="mt-6 space-y-4">
                    <label className="block">
                        <span className="text-sm font-medium text-muted">Email</span>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-line bg-surface-2 p-3.5 text-ink focus:border-violet focus:outline-none"
                        />
                    </label>
                    {state === "error" && <p className="text-sm font-medium text-[#d6336c]">{error}</p>}
                    <button
                        disabled={state === "sending"}
                        className="press w-full rounded-2xl bg-violet py-3.5 font-semibold text-violet-ink disabled:opacity-60"
                    >
                        {state === "sending" ? "Sending link…" : "Email me a sign-in link"}
                    </button>
                </form>
            )}
        </div>
    );
}

function Dashboard({ onSignOut }: { onSignOut: () => void }) {
    return (
        <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-5xl font-extrabold tracking-[-0.04em] text-ink">Site stats</h1>
                <button onClick={onSignOut} className="press inline-flex items-center gap-2 rounded-2xl border border-line bg-surface px-4 py-3 font-semibold text-ink">
                    <LogOut size={16} /> Sign out
                </button>
            </div>
            <VisitorStats />
        </div>
    );
}
