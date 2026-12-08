import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import { absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
    const posts = getAllPosts();
    const latest = posts[0]?.date ?? new Date().toISOString().slice(0, 10);

    return [
        { url: absoluteUrl("/"), lastModified: latest, changeFrequency: "weekly", priority: 1 },
        { url: absoluteUrl("/services"), lastModified: latest, changeFrequency: "monthly", priority: 0.9 },
        { url: absoluteUrl("/blog"), lastModified: latest, changeFrequency: "weekly", priority: 0.8 },
        ...posts.map((p) => ({
            url: absoluteUrl(`/blog/${p.slug}`),
            lastModified: p.date,
            changeFrequency: "monthly" as const,
            priority: 0.7,
        })),
    ];
}
