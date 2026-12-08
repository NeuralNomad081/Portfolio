import { getAllPosts, getPost } from "@/lib/blog";
import { postMarkdown, textHeaders } from "@/lib/llms";

// Served at /blog/<slug>.md through a rewrite in next.config.ts: the raw Markdown of a post,
// for AI agents that would rather not parse HTML.
export const dynamicParams = false;

export function generateStaticParams() {
    return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
    const post = getPost((await params).slug);
    if (!post) return new Response("Not found", { status: 404 });
    return new Response(postMarkdown(post), { headers: textHeaders("text/markdown") });
}
