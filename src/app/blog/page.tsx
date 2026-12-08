import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, formatDate, readingTime } from "@/lib/blog";
import PixelArt, { SPRITES } from "@/components/PixelArt";
import { blogSchema, jsonLd } from "@/lib/site";

export const dynamic = "force-static";

export const metadata: Metadata = {
    title: "Blog: AI engineering, LLM agents and RAG",
    description:
        "Shashwat Pandey's notes on building AI agents, RAG systems, voice agents, LLM cost controls and production AI backends, with real numbers from shipped systems.",
    alternates: { canonical: "/blog", types: { "application/rss+xml": "/rss.xml" } },
    openGraph: {
        type: "website",
        url: "/blog",
        title: "Blog: AI engineering, LLM agents and RAG",
        description: "Notes on building LLM agents, RAG systems and production AI backends.",
    },
};

export default function BlogIndex() {
    const posts = getAllPosts();

    return (
        <main className="min-h-screen px-5 pt-32 pb-24 md:px-10">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(blogSchema(posts))} />
            <div className="mx-auto max-w-3xl">
                <div className="flex items-end justify-between gap-6">
                    <div>
                        <h1 className="font-display text-6xl md:text-7xl font-extrabold tracking-[-0.045em] text-ink">Blog</h1>
                        <p className="mt-4 max-w-[46ch] text-lg text-muted">
                            Notes from building LLM agents, RAG systems and the backends behind them.
                        </p>
                    </div>
                    <PixelArt
                        sprite={SPRITES.brackets}
                        face="var(--surface-2)"
                        mark="var(--violet)"
                        side="color-mix(in oklab, var(--violet) 45%, var(--bg-2))"
                        className="hidden w-20 shrink-0 animate-float sm:block"
                    />
                </div>

                {posts.length === 0 && (
                    <div className="clay mt-12 p-8">
                        <p className="font-pixel text-3xl leading-none text-violet">No posts yet</p>
                        <p className="mt-3 text-muted">The first one is being written. Check back soon.</p>
                    </div>
                )}

                <ul className="mt-12 space-y-6">
                    {posts.map((post) => (
                        <li key={post.slug}>
                            <Link
                                href={`/blog/${post.slug}`}
                                className="clay group block p-7 transition-transform duration-200 hover:-translate-y-1"
                            >
                                <p className="font-pixel text-xl leading-none text-muted">
                                    <time dateTime={post.date}>{formatDate(post.date)}</time>&nbsp;&nbsp;{readingTime(post.content)} min read
                                </p>
                                <h2 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight text-ink group-hover:text-violet transition-colors">
                                    {post.title}
                                </h2>
                                <p className="mt-3 text-muted">{post.description}</p>
                                {post.tags.length > 0 && (
                                    <ul className="mt-5 flex flex-wrap gap-2">
                                        {post.tags.map((t) => (
                                            <li key={t} className="rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-sm font-medium text-ink/80">
                                                {t}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
