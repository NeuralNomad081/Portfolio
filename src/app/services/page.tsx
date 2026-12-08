import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts } from "@/lib/blog";
import { faqs, jsonLd, services, servicesSchema } from "@/lib/site";
import PixelArt, { SPRITES } from "@/components/PixelArt";

export const dynamic = "force-static";

const title = "AI Engineering Services: AI Agents, RAG and LLM Development";
const description =
    "Hire Shashwat Pandey, an AI engineer, for AI agent development, RAG systems, voice and WhatsApp AI agents, LLM integration with cost controls, and ML backends on AWS, Azure and GCP.";

export const metadata: Metadata = {
    title,
    description,
    keywords: [
        "AI services",
        "AI development services",
        "AI engineering services",
        "hire AI engineer",
        "freelance AI engineer",
        "AI agent development",
        "RAG development services",
        "LLM integration",
        "voice AI agent development",
        "WhatsApp chatbot development",
        "MLOps consulting",
    ],
    alternates: { canonical: "/services" },
    openGraph: { type: "website", url: "/services", title, description },
};

export default function ServicesPage() {
    const posts = new Map(getAllPosts().map((p) => [p.slug, p]));

    return (
        <main className="min-h-screen px-5 pt-32 pb-24 md:px-10">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(servicesSchema())} />
            <div className="mx-auto max-w-4xl">
                <div className="flex items-end justify-between gap-6">
                    <div>
                        <p className="font-pixel text-xl leading-none text-muted">AI services</p>
                        <h1 className="mt-3 font-display text-5xl md:text-7xl font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
                            AI engineering, from prototype to production
                        </h1>
                        <p className="mt-5 max-w-[56ch] text-lg text-muted">
                            I&apos;m Shashwat Pandey, an AI engineer in Bengaluru working with teams worldwide. I build AI agents, RAG
                            systems and the backends that keep them fast, reliable and affordable. Right now that means AI root-cause
                            analysis for BP&apos;s logistics on Claude and AWS.
                        </p>
                    </div>
                    <PixelArt
                        sprite={SPRITES.brackets}
                        face="var(--surface-2)"
                        mark="var(--violet)"
                        side="color-mix(in oklab, var(--violet) 45%, var(--bg-2))"
                        className="hidden w-24 shrink-0 animate-float md:block"
                    />
                </div>

                <h2 className="sr-only">Services</h2>
                <ul className="mt-14 grid gap-6 md:grid-cols-2">
                    {services.map((s) => {
                        const reading = s.related.map((slug) => posts.get(slug)).filter((p) => p !== undefined);
                        return (
                            <li key={s.id} id={s.id} className="clay scroll-mt-28 p-7">
                                <h3 className="text-2xl font-bold tracking-tight text-ink">{s.name}</h3>
                                <p className="mt-3 text-muted">{s.summary}</p>
                                {reading.length > 0 && (
                                    <div className="mt-5">
                                        <p className="font-pixel text-lg leading-none text-muted">Read how I approach it</p>
                                        <ul className="mt-2 space-y-1.5">
                                            {reading.map((p) => (
                                                <li key={p.slug}>
                                                    <Link
                                                        href={`/blog/${p.slug}`}
                                                        className="text-violet underline-offset-4 hover:underline"
                                                    >
                                                        {p.title}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>

                <section className="mt-20" aria-labelledby="faq">
                    <h2 id="faq" className="font-display text-4xl md:text-5xl font-extrabold tracking-[-0.04em] text-ink">
                        Questions
                    </h2>
                    <dl className="mt-8 space-y-6">
                        {faqs.map((f) => (
                            <div key={f.q} className="clay p-6">
                                <dt className="text-lg font-bold text-ink">{f.q}</dt>
                                <dd className="mt-2 text-muted">{f.a}</dd>
                            </div>
                        ))}
                    </dl>
                </section>

                <div className="clay mt-16 flex flex-wrap items-center justify-between gap-4 p-6">
                    <p className="text-ink">Have an AI project in mind? Tell me what you&apos;re building.</p>
                    <Link href="/#contact" className="press rounded-2xl bg-violet px-5 py-3 font-semibold text-violet-ink">
                        Get in touch
                    </Link>
                </div>
            </div>
        </main>
    );
}
