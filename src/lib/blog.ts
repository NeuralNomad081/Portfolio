import fs from "node:fs";
import path from "node:path";
import { cache } from "react";

/**
 * Blog posts are Markdown files in /content/blog, read at build time.
 * There is no database and no write API: the only way to add or change a post is to
 * edit a file, push to main, and deploy.
 *
 * Each file starts with frontmatter. The folder doubles as an Open Knowledge Format
 * (OKF v0.2) bundle: every post carries the required `type`, plus `title`, `description`,
 * `tags` and the lifecycle field `status` (draft posts are never rendered).
 *
 *   ---
 *   type: Article
 *   title: My post
 *   description: One-sentence summary.
 *   date: 2026-12-08
 *   tags: [agents, rag]
 *   status: stable
 *   ---
 */

export type Post = {
    slug: string;
    title: string;
    description: string;
    date: string; // YYYY-MM-DD
    tags: string[];
    content: string;
    headings: string[];
};

const DIR = path.join(process.cwd(), "content", "blog");
const RESERVED = new Set(["index.md", "log.md"]);

function parseFrontmatter(raw: string, file: string) {
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
    if (!match) throw new Error(`${file}: missing frontmatter block`);
    const data: Record<string, string | string[]> = {};
    for (const line of match[1].split(/\r?\n/)) {
        if (!line.trim() || line.trim().startsWith("#")) continue;
        const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
        if (!kv) throw new Error(`${file}: can't parse frontmatter line "${line}"`);
        const value = kv[2].trim();
        data[kv[1]] = value.startsWith("[")
            ? value.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean)
            : value.replace(/^["']|["']$/g, "");
    }
    return { data, body: match[2] };
}

function str(v: string | string[] | undefined, field: string, file: string) {
    if (typeof v !== "string" || !v) throw new Error(`${file}: frontmatter "${field}" is required`);
    return v;
}

export const getAllPosts = cache((): Post[] => {
    if (!fs.existsSync(DIR)) return [];
    const posts: Post[] = [];
    for (const file of fs.readdirSync(DIR)) {
        if (!file.endsWith(".md") || RESERVED.has(file)) continue;
        const { data, body } = parseFrontmatter(fs.readFileSync(path.join(DIR, file), "utf8"), file);
        str(data.type, "type", file);
        if (data.status === "draft" || data.status === "deprecated") continue;
        const date = str(data.date, "date", file);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
        posts.push({
            slug: file.replace(/\.md$/, ""),
            title: str(data.title, "title", file),
            description: str(data.description, "description", file),
            date,
            tags: Array.isArray(data.tags) ? data.tags : [],
            content: body.trim(),
            headings: [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim()),
        });
    }
    return posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
});

export function getPost(slug: string) {
    return getAllPosts().find((p) => p.slug === slug) ?? null;
}

export function readingTime(markdown: string) {
    const words = markdown.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
}

export function formatDate(date: string) {
    return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}
