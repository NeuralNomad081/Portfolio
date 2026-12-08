import { getAllPosts, getPost, formatDate } from "@/lib/blog";
import { ogCard, ogSize } from "@/lib/og";

export const alt = "Blog post by Shashwat Pandey";
export const size = ogSize;
export const contentType = "image/png";
export const dynamicParams = false;

export function generateStaticParams() {
    return getAllPosts().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
    const post = getPost((await params).slug);
    return ogCard({
        eyebrow: "Shashwat Pandey · Blog",
        title: post?.title ?? "AI engineering notes",
        footer: post ? `${formatDate(post.date)} · ${post.tags.slice(0, 3).join(" · ")}` : "",
    });
}
