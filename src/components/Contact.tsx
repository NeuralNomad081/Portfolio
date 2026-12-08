"use client";
import React from "react";
import { Mail, Linkedin, Github, Send } from "lucide-react";
import PixelArt, { SPRITES } from "./PixelArt";

const channels = [
    { href: "mailto:shashwatp011@gmail.com", label: "shashwatp011@gmail.com", Icon: Mail, external: false },
    { href: "https://www.linkedin.com/in/shashwatpandey011", label: "LinkedIn", Icon: Linkedin, external: true },
    { href: "https://github.com/NeuralNomad081", label: "GitHub", Icon: Github, external: true },
];

export default function Contact() {
    return (
        <section id="contact" className="scroll-mt-24 px-5 pt-28 pb-12 md:px-10">
            <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
                <div>
                    <PixelArt
                        sprite={SPRITES.smiley}
                        face="var(--volt)"
                        mark="#1b1442"
                        side="#8fa61a"
                        className="mb-8 w-20 animate-float"
                        title="Pixel smiley"
                    />
                    <h2 className="font-display text-5xl md:text-6xl font-extrabold tracking-[-0.04em] text-ink">
                        Let&apos;s build something
                    </h2>
                    <p className="mt-4 max-w-[42ch] text-lg text-muted">
                        Hiring an AI engineer, or need an LLM agent taken from prototype to production? Drop me a line.
                    </p>
                    <ul className="mt-8 flex flex-col gap-3">
                        {channels.map(({ href, label, Icon, external }) => (
                            <li key={href}>
                                <a
                                    href={href}
                                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                    className="press inline-flex items-center gap-3 rounded-2xl border border-line bg-surface px-5 py-3.5 font-semibold text-ink"
                                >
                                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet text-violet-ink">
                                        <Icon size={18} />
                                    </span>
                                    {label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="clay p-7 md:p-9">
                    <h3 className="mb-6 text-2xl font-bold tracking-tight text-ink">Send me a message</h3>
                    <ContactForm />
                </div>
            </div>

            <footer className="mx-auto mt-24 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-sm text-muted">
                <span>© {new Date().getFullYear()} Shashwat Pandey</span>
                <a href="#top" className="font-pixel text-xl leading-none hover:text-ink">back to top ^</a>
            </footer>
        </section>
    );
}

function ContactForm() {
    const [status, setStatus] = React.useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = React.useState('');

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setStatus('loading');
        setErrorMessage('');

        const formData = new FormData(event.currentTarget);
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            message: formData.get('message'),
        };

        try {
            const response = await fetch('/api/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to send message');
            }

            setStatus('success');
            (event.target as HTMLFormElement).reset();
        } catch (error) {
            console.error(error);
            setStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Something went wrong');
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                    name="name"
                    required
                    type="text"
                    placeholder="Name"
                    disabled={status === 'loading'}
                    className="w-full rounded-xl border border-line bg-surface-2 p-3.5 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none disabled:opacity-50"
                />
                <input
                    name="email"
                    required
                    type="email"
                    placeholder="Email"
                    disabled={status === 'loading'}
                    className="w-full rounded-xl border border-line bg-surface-2 p-3.5 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none disabled:opacity-50"
                />
            </div>
            <textarea
                name="message"
                required
                placeholder="Message"
                rows={4}
                disabled={status === 'loading'}
                className="w-full rounded-xl border border-line bg-surface-2 p-3.5 text-ink placeholder:text-muted/70 focus:border-violet focus:outline-none disabled:opacity-50"
            ></textarea>

            {status === 'error' && (
                <p className="text-sm font-medium text-[#d6336c]">{errorMessage}</p>
            )}

            {status === 'success' && (
                <p className="text-sm font-medium text-[#1f9d55] dark:text-volt">Message sent successfully! I’ll get back to you soon.</p>
            )}

            <button
                type="submit"
                disabled={status === 'loading'}
                className="press flex w-full items-center justify-center gap-2 rounded-2xl bg-violet py-3.5 text-lg font-semibold text-violet-ink disabled:cursor-not-allowed disabled:opacity-70"
            >
                {status === 'loading' ? (
                    <>Sending...</>
                ) : (
                    <><Send size={18} /> Send Message</>
                )}
            </button>
        </form>
    );
}
