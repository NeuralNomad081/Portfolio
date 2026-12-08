import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPost, formatDate, readingTime } from "@/lib/blog";
import Markdown from "@/components/Markdown";
import { SITE_URL, jsonLd, postSchema, site } from "@/lib/site";

// Every post is pre-rendered at build time; unknown slugs 404 instead of rendering on demand.
export const dynamicParams = false;

export function generateStaticParams() {
    return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const post = getPost((await params).slug);
    if (!post) return { title: "Post not found", robots: { index: false } };
    const path = `/blog/${post.slug}`;
    return {
        title: post.title,
        description: post.description,
        keywords: [...post.tags, "AI engineering", "LLM", site.name],
        authors: [{ name: site.name, url: SITE_URL }],
        alternates: {
            canonical: path,
            types: { "text/markdown": `${path}.md` },
        },
        openGraph: {
            title: post.title,
            description: post.description,
            type: "article",
            url: path,
            siteName: site.name,
            publishedTime: post.date,
            modifiedTime: post.date,
            authors: [SITE_URL],
            section: post.tags[0],
            tags: post.tags,
        },
        twitter: { card: "summary_large_image", title: post.title, description: post.description },
    };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
    const post = getPost((await params).slug);
    if (!post) notFound();
    const related = getAllPosts()
        .filter((p) => p.slug !== post.slug)
        .map((p) => ({ p, score: p.tags.filter((t) => post.tags.includes(t)).length }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(({ p }) => p);

    return (
        <main className="min-h-screen px-5 pt-32 pb-24 md:px-10">
            <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(postSchema(post))} />
            <article className="mx-auto max-w-[68ch]">
                <Link href="/blog" className="font-pixel text-xl leading-none text-muted hover:text-ink">
                    &lt; all posts
                </Link>
                <h1 className="mt-6 font-display text-4xl md:text-6xl font-extrabold leading-[1.02] tracking-[-0.04em] text-ink">
                    {post.title}
                </h1>
                <p className="mt-5 font-pixel text-xl leading-none text-muted">
                    <time dateTime={post.date}>{formatDate(post.date)}</time>&nbsp;&nbsp;{readingTime(post.content)} min read
                </p>
                {post.tags.length > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-2">
                        {post.tags.map((t) => (
                            <li key={t} className="rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-sm font-medium text-ink/80">
                                {t}
                            </li>
                        ))}
                    </ul>
                )}
                <div className="mt-10 text-[1.075rem]">
                    <Markdown>{post.content}</Markdown>
                </div>
                {related.length > 0 && (
                    <nav aria-label="Related posts" className="mt-16">
                        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">Keep reading</h2>
                        <ul className="mt-4 space-y-3">
                            {related.map((r) => (
                                <li key={r.slug}>
                                    <Link href={`/blog/${r.slug}`} className="text-violet underline-offset-4 hover:underline">
                                        {r.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
                <div className="clay mt-16 flex flex-wrap items-center justify-between gap-4 p-6">
                    <p className="text-ink">
                        Building something with LLMs? I&apos;d like to hear about it.{" "}
                        <Link href="/services" className="text-violet underline-offset-4 hover:underline">
                            See my AI services
                        </Link>
                        .
                    </p>
                    <Link href="/#contact" className="press rounded-2xl bg-violet px-5 py-3 font-semibold text-violet-ink">
                        Get in touch
                    </Link>
                </div>
            </article>
        </main>
    );
}
